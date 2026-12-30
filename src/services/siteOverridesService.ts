import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { SiteOverridesDoc } from '../types/siteOverrides';
import { sanitizeSiteOverrides } from '../utils/siteOverrides';
import type { PublishedSiteConfig } from '../utils/ownerPortal';
import { normalizeDownloadButtonSettings } from '../types/ecosystem';

function toMillis(ts: unknown): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

function mapDocToSiteOverrides(data: Record<string, unknown>): SiteOverridesDoc {
  return sanitizeSiteOverrides({
    ...(data as Partial<SiteOverridesDoc>),
    id: String(data.id || 'live'),
    updatedBy: String(data.updatedBy || ''),
    updatedAtMs: toMillis(data.updatedAt),
  });
}

function mapDocToPublishedConfig(data: Record<string, unknown>): PublishedSiteConfig {
  return {
    id: String(data.id || 'published'),
    defaultDarkMode: Boolean(data.defaultDarkMode),
    dayPalette: data.dayPalette as PublishedSiteConfig['dayPalette'],
    nightPalette: data.nightPalette as PublishedSiteConfig['nightPalette'],
    surface: data.surface as PublishedSiteConfig['surface'],
    motion: data.motion as PublishedSiteConfig['motion'],
    announcementEnabled: Boolean(data.announcementEnabled),
    announcementEn: String(data.announcementEn || ''),
    announcementAr: String(data.announcementAr || ''),
    sponsorshipEnabled: Boolean(data.sponsorshipEnabled),
    sponsorshipLabelEn: String(data.sponsorshipLabelEn || ''),
    sponsorshipLabelAr: String(data.sponsorshipLabelAr || ''),
    sponsorshipPartnerName: String(data.sponsorshipPartnerName || ''),
    sponsorshipPartnerUrl: String(data.sponsorshipPartnerUrl || ''),
    downloadButton: data.downloadButton
      ? normalizeDownloadButtonSettings(data.downloadButton as Record<string, unknown>)
      : undefined,
    heroImageUrl: data.heroImageUrl ? String(data.heroImageUrl) : undefined,
    heroVideoUrl: data.heroVideoUrl ? String(data.heroVideoUrl) : undefined,
    heroSloganEn: data.heroSloganEn ? String(data.heroSloganEn) : undefined,
    heroSloganAr: data.heroSloganAr ? String(data.heroSloganAr) : undefined,
    updatedBy: String(data.updatedBy || ''),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function fetchLiveSiteOverrides(): Promise<SiteOverridesDoc | null> {
  const path = 'site_overrides/live';
  try {
    const snap = await getDoc(doc(db, 'site_overrides', 'live'));
    if (!snap.exists()) return null;
    return mapDocToSiteOverrides(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeLiveSiteOverrides(
  onData: (overrides: SiteOverridesDoc | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'site_overrides', 'live'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapDocToSiteOverrides(snap.data() as Record<string, unknown>));
    },
    (error) => {
      console.warn('Firestore snapshot warning (site_overrides/live):', error);
      onData(null);
    }
  );
}

export function subscribePublishedSiteConfig(
  onData: (config: PublishedSiteConfig | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'site_config', 'published'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData(mapDocToPublishedConfig(snap.data() as Record<string, unknown>));
    },
    (error) => {
      console.warn('Firestore snapshot warning (site_overrides/live):', error);
      onData(null);
    }
  );
}

const DRAFT_CACHE_KEY = 'fa_site_overrides_draft_v1';

export async function fetchSiteOverridesDraft(): Promise<SiteOverridesDoc | null> {
  try {
    const snap = await getDoc(doc(db, 'site_overrides_drafts', 'current'));
    if (snap.exists()) {
      const mapped = mapDocToSiteOverrides(snap.data() as Record<string, unknown>);
      try {
        window.localStorage.setItem(DRAFT_CACHE_KEY, JSON.stringify(mapped));
      } catch {
        // ignore storage restrictions
      }
      return mapped;
    }
  } catch {
    // fall through to local draft cache
  }
  try {
    const raw = window.localStorage.getItem(DRAFT_CACHE_KEY);
    if (!raw) return null;
    return sanitizeSiteOverrides(JSON.parse(raw) as Partial<SiteOverridesDoc>);
  } catch {
    return null;
  }
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function saveSiteOverridesDraft(
  draft: SiteOverridesDoc,
  ownerUid: string
): Promise<SiteOverridesDoc> {
  const clean = sanitizeSiteOverrides(draft);
  const nextRevision = {
    id: `rev-${Date.now().toString(36)}`,
    summary: 'Saved website draft',
    timestampMs: Date.now(),
    status: 'draft' as const,
  };
  const revisionHistory = [nextRevision, ...(clean.revisionHistory ?? [])].slice(0, 15);
  const payload = stripUndefinedDeep({
    id: 'current',
    brand: clean.brand,
    hero: clean.hero,
    sectionsMeta: clean.sectionsMeta,
    sectionOrder: clean.sectionOrder,
    hiddenSections: clean.hiddenSections,
    customBlocks: clean.customBlocks,
    legal: clean.legal,
    ...(clean.heroMediaStyle ? { heroMediaStyle: clean.heroMediaStyle } : {}),
    ...(clean.sectionStyles ? { sectionStyles: clean.sectionStyles } : {}),
    revisionHistory,
    updatedBy: ownerUid,
  });

  try {
    window.localStorage.setItem(
      DRAFT_CACHE_KEY,
      JSON.stringify({ ...clean, revisionHistory, updatedBy: ownerUid, updatedAtMs: Date.now() })
    );
  } catch {
    // ignore storage errors
  }

  try {
    await setDoc(doc(db, 'site_overrides_drafts', 'current'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_overrides_drafts/current');
  }

  return {
    ...clean,
    revisionHistory,
    updatedBy: ownerUid,
    updatedAtMs: Date.now(),
  };
}

export async function discardSiteOverridesDraft(): Promise<void> {
  try {
    window.localStorage.removeItem(DRAFT_CACHE_KEY);
  } catch {
    // ignore
  }
  try {
    await deleteDoc(doc(db, 'site_overrides_drafts', 'current'));
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code !== 'not-found') {
      handleFirestoreError(error, OperationType.DELETE, 'site_overrides_drafts/current');
    }
  }
}

export async function publishLiveSiteOverrides(
  draft: SiteOverridesDoc,
  ownerUid: string
): Promise<SiteOverridesDoc> {
  const path = 'site_overrides/live';
  try {
    const clean = sanitizeSiteOverrides(draft);
    const nextRevision = {
      id: `rev-${Date.now().toString(36)}`,
      summary: 'Published live to website',
      timestampMs: Date.now(),
      status: 'published' as const,
    };
    const revisionHistory = [nextRevision, ...(clean.revisionHistory ?? [])].slice(0, 15);
    const payload = stripUndefinedDeep({
      id: 'live',
      brand: clean.brand,
      hero: clean.hero,
      sectionsMeta: clean.sectionsMeta,
      sectionOrder: clean.sectionOrder,
      hiddenSections: clean.hiddenSections,
      customBlocks: clean.customBlocks,
      legal: clean.legal,
      ...(clean.heroMediaStyle ? { heroMediaStyle: clean.heroMediaStyle } : {}),
      ...(clean.sectionStyles ? { sectionStyles: clean.sectionStyles } : {}),
      revisionHistory,
      updatedBy: ownerUid,
    });
    await setDoc(doc(db, 'site_overrides', 'live'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    // Remove stale draft from both local cache and Firestore so reopening editor reflects live state
    try {
      window.localStorage.removeItem(DRAFT_CACHE_KEY);
    } catch {
      // ignore
    }
    try {
      await deleteDoc(doc(db, 'site_overrides_drafts', 'current'));
    } catch {
      // draft may not exist
    }
    return { ...clean, revisionHistory, updatedBy: ownerUid, updatedAtMs: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetLiveSiteOverrides(): Promise<void> {
  const path = 'site_overrides/live';
  try {
    window.localStorage.removeItem(DRAFT_CACHE_KEY);
  } catch {
    // ignore
  }
  try {
    await deleteDoc(doc(db, 'site_overrides_drafts', 'current'));
  } catch {
    // ignore if absent
  }
  try {
    await deleteDoc(doc(db, 'site_overrides', 'live'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
