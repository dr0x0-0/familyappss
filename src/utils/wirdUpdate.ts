import { isSafeExternalUrl, sanitizePlainText } from './validation';

export interface WirdUpdateManifest {
  versionCode: number;
  versionName: string;
  title: string;
  updateMessage: string;
  highlights: string[];
  websiteUrl: string;
  downloadUrl: string;
  publishedAt: string;
}

export const WIRD_JSON_LIVE_URL = 'https://familyappss-familyapps.vercel.app/wird/version.json';
export const WIRD_PAGE_URL = 'https://familyappss-familyapps.vercel.app/wird';
export const WIRD_DOWNLOAD_PAGE_URL = 'https://familyappss-familyapps.vercel.app/wird/download';
export const WIRD_DIRECT_APK_URL =
  'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk';

export const WIRD_UPDATE_CONSTRAINTS = {
  maxVersionCode: 999999,
  maxVersionNameLen: 32,
  maxTitleLen: 140,
  maxMessageLen: 600,
  maxHighlights: 12,
  maxHighlightLen: 180,
  maxUrlLen: 500,
  dateRegex: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
} as const;

export const DEFAULT_WIRD_UPDATE_MANIFEST: WirdUpdateManifest = {
  versionCode: 5,
  versionName: '4.1',
  title: 'الإصدار ٤.١ متاح الآن',
  updateMessage: 'تحديث جديد يتضمن تحسينات جديدة ومزايا إضافية.',
  highlights: [
    'ميزة جديدة أو تحسين ملموس',
    'تحسين الأداء والاستقرار',
  ],
  websiteUrl: WIRD_PAGE_URL,
  downloadUrl: WIRD_DOWNLOAD_PAGE_URL,
  publishedAt: '2027-03-01',
};

function cleanUrl(raw: unknown, fallback: string): string {
  const value = typeof raw === 'string' ? raw.trim().slice(0, WIRD_UPDATE_CONSTRAINTS.maxUrlLen) : '';
  if (!value) return fallback;
  return isSafeExternalUrl(value) ? value : fallback;
}

export function normalizeWirdUpdateManifest(
  raw: Partial<WirdUpdateManifest> | Record<string, unknown> | null | undefined
): WirdUpdateManifest {
  const input = (raw || {}) as Record<string, unknown>;

  const rawCode = Number(input.versionCode);
  const versionCode = Number.isFinite(rawCode)
    ? Math.max(1, Math.min(WIRD_UPDATE_CONSTRAINTS.maxVersionCode, Math.round(rawCode)))
    : DEFAULT_WIRD_UPDATE_MANIFEST.versionCode;

  const versionName =
    sanitizePlainText(String(input.versionName ?? ''))
      .trim()
      .slice(0, WIRD_UPDATE_CONSTRAINTS.maxVersionNameLen) ||
    DEFAULT_WIRD_UPDATE_MANIFEST.versionName;

  const title =
    sanitizePlainText(String(input.title ?? ''))
      .trim()
      .slice(0, WIRD_UPDATE_CONSTRAINTS.maxTitleLen) ||
    DEFAULT_WIRD_UPDATE_MANIFEST.title;

  const updateMessage =
    sanitizePlainText(String(input.updateMessage ?? ''))
      .trim()
      .slice(0, WIRD_UPDATE_CONSTRAINTS.maxMessageLen) ||
    DEFAULT_WIRD_UPDATE_MANIFEST.updateMessage;

  const rawHighlights = Array.isArray(input.highlights) ? input.highlights : [];
  const highlights = rawHighlights
    .map((item) =>
      sanitizePlainText(String(item ?? ''))
        .trim()
        .slice(0, WIRD_UPDATE_CONSTRAINTS.maxHighlightLen)
    )
    .filter(Boolean)
    .slice(0, WIRD_UPDATE_CONSTRAINTS.maxHighlights);

  const rawDate = typeof input.publishedAt === 'string' ? input.publishedAt.trim() : '';
  const publishedAt = WIRD_UPDATE_CONSTRAINTS.dateRegex.test(rawDate)
    ? rawDate
    : DEFAULT_WIRD_UPDATE_MANIFEST.publishedAt;

  return {
    versionCode,
    versionName,
    title,
    updateMessage,
    highlights:
      highlights.length > 0 ? highlights : [...DEFAULT_WIRD_UPDATE_MANIFEST.highlights],
    websiteUrl: cleanUrl(input.websiteUrl, DEFAULT_WIRD_UPDATE_MANIFEST.websiteUrl),
    downloadUrl: cleanUrl(input.downloadUrl, DEFAULT_WIRD_UPDATE_MANIFEST.downloadUrl),
    publishedAt,
  };
}

export function formatWirdUpdateJson(manifest: WirdUpdateManifest): string {
  return JSON.stringify(normalizeWirdUpdateManifest(manifest), null, 2);
}

export function parseWirdUpdateJson(rawText: string): {
  manifest: WirdUpdateManifest | null;
  error: string | null;
} {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { manifest: null, error: 'JSON must be an object with update fields.' };
    }
    return {
      manifest: normalizeWirdUpdateManifest(parsed as Record<string, unknown>),
      error: null,
    };
  } catch (err) {
    return {
      manifest: null,
      error: err instanceof Error ? err.message : 'Invalid JSON format.',
    };
  }
}
