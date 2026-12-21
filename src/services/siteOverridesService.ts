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
  const path = 'site_overrides/live';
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
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePublishedSiteConfig(
  onData: (config: PublishedSiteConfig | null) => void
): Unsubscribe {
  const path = 'site_config/published';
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
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function publishLiveSiteOverrides(
  draft: SiteOverridesDoc,
  ownerUid: string
): Promise<void> {
  const path = 'site_overrides/live';
  try {
    const clean = sanitizeSiteOverrides(draft);
    await setDoc(doc(db, 'site_overrides', 'live'), {
      id: 'live',
      brand: clean.brand,
      hero: clean.hero,
      sectionsMeta: clean.sectionsMeta,
      sectionOrder: clean.sectionOrder,
      hiddenSections: clean.hiddenSections,
      customBlocks: clean.customBlocks,
      legal: clean.legal,
      updatedBy: ownerUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetLiveSiteOverrides(): Promise<void> {
  const path = 'site_overrides/live';
  try {
    await deleteDoc(doc(db, 'site_overrides', 'live'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
