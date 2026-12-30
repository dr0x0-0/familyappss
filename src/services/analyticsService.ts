import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CURRENT_POLICY_VERSION,
  hasAnalyticsConsent,
  isValidVisitorId,
  readStoredLegalConsent,
  type ConsentCategories,
  type ConsentStatus,
} from '../utils/legalConsent';

export interface VisitorProfileDoc {
  id: string;
  visitorType: 'new' | 'returning';
  visitCount: number;
  consentDecision: ConsentStatus;
  consentVersion: string;
  analyticsAllowed: boolean;
  marketingAllowed: boolean;
  preferencesAllowed: boolean;
  lang: 'ar' | 'en';
  prefersDark: boolean;
  firstSeenMs: number;
  lastSeenMs: number;
}

export interface DownloadEventDoc {
  id: string;
  appSlug: string;
  eventType: 'download_click' | 'download_request';
  dateKey: string;
  visitorId: string;
  createdAtMs: number;
}

const SESSION_VISITOR_FLAG_KEY = 'fa_session_visitor_synced_v1';
const SESSION_DL_KEY_PREFIX = 'fa_dl_dedup_v1_';

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return 0;
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function isLikelyBot(): boolean {
  if (typeof navigator === 'undefined') return true;
  const ua = navigator.userAgent || '';
  return /bot|crawl|spider|slurp|headless|lighthouse|pingdom|uptime/i.test(ua);
}

/**
 * Syncs a consented pseudonymous visitor profile to Firestore `visitors/{visitorId}`.
 * NEVER stores emails, raw IPs, names, or browser fingerprints.
 */
export async function syncConsentedVisitorSession(
  visitorId: string,
  meta: {
    lang: 'ar' | 'en';
    isDark: boolean;
    consentDecision: ConsentStatus;
    categories: ConsentCategories;
  }
): Promise<void> {
  if (isLikelyBot() || !isValidVisitorId(visitorId)) return;
  if (!meta.categories.analytics && !meta.categories.preferences) return;

  try {
    if (window.sessionStorage.getItem(SESSION_VISITOR_FLAG_KEY) === visitorId) {
      return;
    }
  } catch {
    // proceed if sessionStorage unavailable
  }

  const ref = doc(db, 'visitors', visitorId);
  const safeDecision: 'accepted_all' | 'rejected_optional' | 'custom' =
    meta.consentDecision === 'accepted_all' ||
    meta.consentDecision === 'rejected_optional' ||
    meta.consentDecision === 'custom'
      ? meta.consentDecision
      : 'custom';

  const markSynced = () => {
    try {
      window.sessionStorage.setItem(SESSION_VISITOR_FLAG_KEY, visitorId);
    } catch {
      // ignore
    }
  };

  try {
    await updateDoc(ref, {
      visitorType: 'returning',
      visitCount: increment(1),
      consentDecision: safeDecision,
      consentVersion: CURRENT_POLICY_VERSION,
      analyticsAllowed: Boolean(meta.categories.analytics),
      marketingAllowed: Boolean(meta.categories.marketing),
      preferencesAllowed: Boolean(meta.categories.preferences),
      lang: meta.lang,
      prefersDark: Boolean(meta.isDark),
      lastSeenAt: serverTimestamp(),
    });
    markSynced();
  } catch {
    try {
      await setDoc(ref, {
        id: visitorId,
        visitorType: 'new',
        visitCount: 1,
        consentDecision: safeDecision,
        consentVersion: CURRENT_POLICY_VERSION,
        analyticsAllowed: Boolean(meta.categories.analytics),
        marketingAllowed: Boolean(meta.categories.marketing),
        preferencesAllowed: Boolean(meta.categories.preferences),
        lang: meta.lang,
        prefersDark: Boolean(meta.isDark),
        firstSeenAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
      markSynced();
    } catch {
      // Silent catch
    }
  }
}

/**
 * Tracks a genuine download button click or initiated download request with per-session
 * deduplication and bot filtering. Attaches a pseudonymous visitorId ONLY when analytics
 * consent is active; otherwise logs purely anonymous aggregate event telemetry.
 */
export async function trackDownloadEvent(
  appSlug: string,
  eventType: 'download_click' | 'download_request',
  explicitVisitorId?: string | null
): Promise<void> {
  if (isLikelyBot()) return;
  const consent = readStoredLegalConsent();
  const analyticsAllowed = Boolean(consent && hasAnalyticsConsent(consent.categories));

  const cleanSlug = appSlug.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 64);
  if (!cleanSlug) return;

  const dateKey = getTodayDateKey();
  const dedupKey = `${SESSION_DL_KEY_PREFIX}${dateKey}_${eventType}_${cleanSlug}`;
  try {
    if (window.sessionStorage.getItem(dedupKey) === '1') {
      return;
    }
  } catch {
    // continue
  }

  const eventId = `dl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const visitorId =
    analyticsAllowed && isValidVisitorId(explicitVisitorId) ? explicitVisitorId : 'anonymous';

  try {
    await setDoc(doc(db, 'download_events', eventId), {
      id: eventId,
      appSlug: cleanSlug,
      eventType,
      dateKey,
      visitorId,
      createdAt: serverTimestamp(),
    });
    try {
      window.sessionStorage.setItem(dedupKey, '1');
    } catch {
      // ignore
    }
  } catch {
    // Passive telemetry must never block user downloads
  }
}

export async function fetchOwnerVisitors(maxRows = 120): Promise<VisitorProfileDoc[]> {
  const path = 'visitors';
  try {
    const q = query(
      collection(db, 'visitors'),
      orderBy('lastSeenAt', 'desc'),
      limit(Math.min(maxRows, 200))
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        visitorType: d.visitorType === 'returning' ? 'returning' : 'new',
        visitCount: Number(d.visitCount || 1),
        consentDecision: (d.consentDecision as ConsentStatus) || 'unset',
        consentVersion: String(d.consentVersion || ''),
        analyticsAllowed: Boolean(d.analyticsAllowed),
        marketingAllowed: Boolean(d.marketingAllowed),
        preferencesAllowed: Boolean(d.preferencesAllowed),
        lang: d.lang === 'en' ? 'en' : 'ar',
        prefersDark: Boolean(d.prefersDark),
        firstSeenMs: toMillis(d.firstSeenAt),
        lastSeenMs: toMillis(d.lastSeenAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOwnerDownloadEvents(maxRows = 200): Promise<DownloadEventDoc[]> {
  const path = 'download_events';
  try {
    const q = query(
      collection(db, 'download_events'),
      orderBy('createdAt', 'desc'),
      limit(Math.min(maxRows, 300))
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        appSlug: String(d.appSlug || ''),
        eventType: d.eventType === 'download_request' ? 'download_request' : 'download_click',
        dateKey: String(d.dateKey || ''),
        visitorId: String(d.visitorId || 'anonymous'),
        createdAtMs: toMillis(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
