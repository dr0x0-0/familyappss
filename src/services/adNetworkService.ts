import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AdNetworkApiStatus,
  AdNetworkConfigDoc,
  AdNetworkDomain,
  AdNetworkPlacement,
  AdStatsResponse,
} from '../types/adNetwork';
import { createDefaultAdNetworkConfig, normalizeAdNetworkConfig } from '../utils/adNetwork';

const AD_CONFIG_COLLECTION = 'ad_network_config';
const AD_CONFIG_DOC_ID = 'live';
const AD_CONFIG_PATH = `${AD_CONFIG_COLLECTION}/${AD_CONFIG_DOC_ID}`;

function parseAdConfigSnapshot(data: Record<string, unknown> | undefined): AdNetworkConfigDoc {
  if (!data) return createDefaultAdNetworkConfig('');
  const updatedAtRaw = data.updatedAt as { toMillis?: () => number } | undefined;
  const updatedAtMs =
    updatedAtRaw && typeof updatedAtRaw.toMillis === 'function'
      ? updatedAtRaw.toMillis()
      : Date.now();
  return normalizeAdNetworkConfig({
    ...data,
    updatedAtMs,
  });
}

export async function fetchAdNetworkConfig(): Promise<AdNetworkConfigDoc | null> {
  try {
    const snap = await getDoc(doc(db, AD_CONFIG_COLLECTION, AD_CONFIG_DOC_ID));
    if (!snap.exists()) return null;
    return parseAdConfigSnapshot(snap.data() as Record<string, unknown>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, AD_CONFIG_PATH);
    return null;
  }
}

export function subscribeAdNetworkConfig(
  onUpdate: (config: AdNetworkConfigDoc | null) => void
): () => void {
  const ref = doc(db, AD_CONFIG_COLLECTION, AD_CONFIG_DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(parseAdConfigSnapshot(snap.data() as Record<string, unknown>));
    },
    (err) => {
      console.warn('Firestore snapshot warning (ad_config):', err);
      onUpdate(null);
    }
  );
}

export async function saveAdNetworkConfig(
  config: AdNetworkConfigDoc,
  ownerUid: string
): Promise<AdNetworkConfigDoc> {
  const normalized = normalizeAdNetworkConfig({
    ...config,
    updatedBy: ownerUid,
  });
  const payload = {
    id: AD_CONFIG_DOC_ID,
    globalEnabled: normalized.globalEnabled,
    provider: normalized.provider,
    requireMarketingConsent: normalized.requireMarketingConsent,
    blockIntrusiveFormatsLocally: true,
    websiteCategoryNote: normalized.websiteCategoryNote.slice(0, 180),
    boostCpmStatus: normalized.boostCpmStatus,
    units: normalized.units.slice(0, 12),
    affiliateLinks: normalized.affiliateLinks.slice(0, 6),
    updatedBy: ownerUid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, AD_CONFIG_COLLECTION, AD_CONFIG_DOC_ID), payload);
    return {
      ...normalized,
      updatedBy: ownerUid,
      updatedAtMs: Date.now(),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, AD_CONFIG_PATH);
    throw err;
  }
}

async function getOwnerBearerHeader(): Promise<HeadersInit> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Owner authentication required to query ad network API.');
  }
  const token = await currentUser.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

async function safeJsonResponse<T>(res: Response, fallbackLabel: string): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error(`${fallbackLabel} returned a non-JSON response (HTTP ${res.status}).`);
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new Error(`${fallbackLabel} returned invalid JSON (HTTP ${res.status}).`);
  }
}

export async function fetchAdNetworkApiStatus(): Promise<AdNetworkApiStatus> {
  const headers = await getOwnerBearerHeader();
  const res = await fetch('/api/ads/status', { headers });
  if (!res.ok) {
    throw new Error(`Failed to load ad network status (${res.status})`);
  }
  return await safeJsonResponse<AdNetworkApiStatus>(res, 'Ad network status API');
}

export async function fetchOwnerAdDomains(): Promise<{
  configured: boolean;
  domains: AdNetworkDomain[];
  error?: string;
}> {
  const headers = await getOwnerBearerHeader();
  const res = await fetch('/api/ads/domains', { headers });
  const data = await safeJsonResponse<{
    configured?: boolean;
    domains?: AdNetworkDomain[];
    error?: string;
  }>(res, 'Ad network domains API');
  if (!res.ok) {
    return {
      configured: Boolean(data.configured),
      domains: [],
      error: data.error || `HTTP ${res.status}`,
    };
  }
  return {
    configured: Boolean(data.configured),
    domains: Array.isArray(data.domains) ? data.domains : [],
  };
}

export async function fetchOwnerAdPlacements(domainId?: number): Promise<{
  configured: boolean;
  placements: AdNetworkPlacement[];
  error?: string;
}> {
  const headers = await getOwnerBearerHeader();
  const qs = domainId ? `?domain=${encodeURIComponent(String(domainId))}` : '';
  const res = await fetch(`/api/ads/placements${qs}`, { headers });
  const data = await safeJsonResponse<{
    configured?: boolean;
    placements?: AdNetworkPlacement[];
    error?: string;
  }>(res, 'Ad network placements API');
  if (!res.ok) {
    return {
      configured: Boolean(data.configured),
      placements: [],
      error: data.error || `HTTP ${res.status}`,
    };
  }
  return {
    configured: Boolean(data.configured),
    placements: Array.isArray(data.placements) ? data.placements : [],
  };
}

export async function fetchOwnerAdStats(params: {
  startDate: string;
  finishDate: string;
  groupBy?: 'date' | 'placement' | 'domain' | 'country';
  domainId?: number;
  placementId?: number;
}): Promise<AdStatsResponse> {
  const headers = await getOwnerBearerHeader();
  const sp = new URLSearchParams({
    start_date: params.startDate,
    finish_date: params.finishDate,
    group_by: params.groupBy || 'date',
  });
  if (params.domainId) sp.set('domain', String(params.domainId));
  if (params.placementId) sp.set('placement', String(params.placementId));

  const res = await fetch(`/api/ads/stats?${sp.toString()}`, { headers });
  const data = await safeJsonResponse<AdStatsResponse & { error?: string }>(
    res,
    'Ad network stats API'
  );
  if (!res.ok) {
    throw new Error(data.error || `Failed to load advertising stats (${res.status})`);
  }
  return data;
}
