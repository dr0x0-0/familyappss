import type {
  AppCategory,
  AppMediaImage,
  AppMediaVideo,
  AppPlatform,
  AppPreviewMode,
  AppStatus,
  DownloadButtonSettings,
  Language,
} from '../types/ecosystem';
import type { MotionConfig, SurfaceStyleConfig, ThemePaletteTokens } from '../types/studio';

export const AUTHORIZED_OWNER_EMAIL = 'melsir025@gmail.com';

export interface DailyAnalyticsRow {
  dateKey: string;
  pageViews: number;
  appViews: number;
  gamePlays: number;
  inquiriesCount: number;
  arViews: number;
  enViews: number;
  nightViews: number;
  updatedAtMs?: number;
}

export interface AnalyticsSummary {
  totalPageViews: number;
  totalAppViews: number;
  totalGamePlays: number;
  totalInquiries: number;
  arPercentage: number;
  nightPercentage: number;
  avgDailyViews: number;
  peakDateKey: string | null;
  peakViews: number;
  growthDeltaPercent: number | null;
}

export interface PublishedSiteConfig {
  id: string;
  defaultDarkMode: boolean;
  dayPalette: ThemePaletteTokens;
  nightPalette: ThemePaletteTokens;
  surface: SurfaceStyleConfig;
  motion: MotionConfig;
  announcementEnabled: boolean;
  announcementEn: string;
  announcementAr: string;
  sponsorshipEnabled: boolean;
  sponsorshipLabelEn: string;
  sponsorshipLabelAr: string;
  sponsorshipPartnerName: string;
  sponsorshipPartnerUrl: string;
  downloadButton?: DownloadButtonSettings;
  heroImageUrl?: string;
  heroVideoUrl?: string;
  heroSloganEn?: string;
  heroSloganAr?: string;
  updatedBy: string;
  updatedAtMs?: number;
}

export type InquiryStatus = 'new' | 'reviewed' | 'archived';

export interface InquiryDoc {
  id: string;
  name: string;
  email: string;
  topic: 'general' | 'application' | 'partnership';
  message: string;
  status: InquiryStatus;
  lang: Language;
  createdAtMs: number;
}

export interface ApplicationDraftInput {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  taglineEn: string;
  taglineAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: AppCategory;
  status: AppStatus;
  platforms: AppPlatform[];
  featuresEn: string[];
  featuresAr: string[];
  previewMode: AppPreviewMode;
  imageUrl: string;
  downloadUrl: string;
  mediaImages?: AppMediaImage[];
  mediaVideos?: AppMediaVideo[];
  postContentEn?: string;
  postContentAr?: string;
  isSampleEntry: boolean;
  featured: boolean;
  accentTone: 'emerald' | 'gold' | 'beige';
}

export const BLUEPRINT_CONSTRAINTS = {
  idRegex: /^[a-zA-Z0-9_-]{1,64}$/,
  slugRegex: /^[a-z0-9-]{1,64}$/,
  dateKeyRegex: /^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/,
  emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  inquiryNameMin: 2,
  inquiryNameMax: 80,
  inquiryEmailMax: 120,
  inquiryMessageMin: 10,
  inquiryMessageMax: 1000,
  announcementMax: 180,
  partnerNameMax: 80,
  urlMax: 500,
} as const;

export function isOwnerPortalUrl(search: string, hash: string): boolean {
  try {
    const params = new URLSearchParams(search);
    if (params.get('portal') === 'owner' || params.get('owner') === '1') {
      return true;
    }
  } catch {
    // Ignore invalid query string
  }
  const normalizedHash = hash.trim().toLowerCase();
  return (
    normalizedHash === '#/owner' ||
    normalizedHash === '#owner' ||
    normalizedHash.startsWith('#/owner/') ||
    normalizedHash === '#/admin'
  );
}

export function buildOwnerPortalUrl(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/?portal=owner`;
}

export function isVerifiedOwnerAccount(
  user: { email?: string | null; emailVerified?: boolean | null } | null | undefined
): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === AUTHORIZED_OWNER_EMAIL;
}

export function getTodayDateKey(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function summarizeAnalytics(rows: DailyAnalyticsRow[]): AnalyticsSummary {
  if (rows.length === 0) {
    return {
      totalPageViews: 0,
      totalAppViews: 0,
      totalGamePlays: 0,
      totalInquiries: 0,
      arPercentage: 0,
      nightPercentage: 0,
      avgDailyViews: 0,
      peakDateKey: null,
      peakViews: 0,
      growthDeltaPercent: null,
    };
  }

  const sorted = [...rows].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  let totalPageViews = 0;
  let totalAppViews = 0;
  let totalGamePlays = 0;
  let totalInquiries = 0;
  let totalAr = 0;
  let totalEn = 0;
  let totalNight = 0;
  let peakDateKey: string | null = null;
  let peakViews = -1;

  for (const row of sorted) {
    totalPageViews += Math.max(0, row.pageViews || 0);
    totalAppViews += Math.max(0, row.appViews || 0);
    totalGamePlays += Math.max(0, row.gamePlays || 0);
    totalInquiries += Math.max(0, row.inquiriesCount || 0);
    totalAr += Math.max(0, row.arViews || 0);
    totalEn += Math.max(0, row.enViews || 0);
    totalNight += Math.max(0, row.nightViews || 0);
    if ((row.pageViews || 0) >= peakViews) {
      peakViews = row.pageViews || 0;
      peakDateKey = row.dateKey;
    }
  }

  const langTotal = totalAr + totalEn;
  const arPercentage = langTotal > 0 ? Math.round((totalAr / langTotal) * 100) : 0;
  const nightPercentage =
    totalPageViews > 0 ? Math.min(100, Math.round((totalNight / totalPageViews) * 100)) : 0;
  const avgDailyViews = Math.round((totalPageViews / sorted.length) * 10) / 10;

  let growthDeltaPercent: number | null = null;
  if (sorted.length >= 2) {
    const mid = Math.floor(sorted.length / 2);
    const prevSum = sorted.slice(0, mid).reduce((acc, r) => acc + (r.pageViews || 0), 0);
    const currSum = sorted.slice(mid).reduce((acc, r) => acc + (r.pageViews || 0), 0);
    if (prevSum > 0) {
      growthDeltaPercent = Math.round(((currSum - prevSum) / prevSum) * 100);
    }
  }

  return {
    totalPageViews,
    totalAppViews,
    totalGamePlays,
    totalInquiries,
    arPercentage,
    nightPercentage,
    avgDailyViews,
    peakDateKey,
    peakViews: Math.max(0, peakViews),
    growthDeltaPercent,
  };
}

export function validateApplicationDraft(draft: ApplicationDraftInput): string | null {
  if (!BLUEPRINT_CONSTRAINTS.idRegex.test(draft.id)) {
    return 'Application ID must use letters, digits, or hyphens (1-64 chars).';
  }
  if (!BLUEPRINT_CONSTRAINTS.slugRegex.test(draft.slug)) {
    return 'Slug must be lowercase letters, digits, or hyphens.';
  }
  if (draft.nameEn.trim().length < 2 || draft.nameEn.trim().length > 80) {
    return 'English name must be 2 to 80 characters.';
  }
  if (draft.nameAr.trim().length < 2 || draft.nameAr.trim().length > 80) {
    return 'Arabic name must be 2 to 80 characters.';
  }
  if (draft.taglineEn.trim().length < 4 || draft.taglineEn.trim().length > 180) {
    return 'English tagline must be 4 to 180 characters.';
  }
  if (draft.taglineAr.trim().length < 4 || draft.taglineAr.trim().length > 180) {
    return 'Arabic tagline must be 4 to 180 characters.';
  }
  if (draft.descriptionEn.trim().length < 10 || draft.descriptionEn.trim().length > 600) {
    return 'English description must be 10 to 600 characters.';
  }
  if (draft.descriptionAr.trim().length < 10 || draft.descriptionAr.trim().length > 600) {
    return 'Arabic description must be 10 to 600 characters.';
  }
  if (draft.platforms.length < 1 || draft.platforms.length > 5) {
    return 'Select between 1 and 5 platforms.';
  }
  if (draft.featuresEn.length < 1 || draft.featuresAr.length < 1) {
    return 'Provide at least 1 English and 1 Arabic feature.';
  }
  if (draft.downloadUrl.trim()) {
    try {
      const parsed = new URL(draft.downloadUrl.trim());
      if (parsed.protocol !== 'https:') {
        return 'Download URL must use https://.';
      }
    } catch {
      return 'Download URL is invalid.';
    }
  }
  return null;
}
