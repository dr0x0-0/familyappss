import type { PlatformId } from '../types/ecosystem';
import type { ApplicationDraftInput } from '../utils/ownerPortal';

export type BlobItemKind = 'package' | 'image' | 'video' | 'archive' | 'document';
export type BlobAccessLevel = 'private' | 'public';

export const EXPECTED_BLOB_STORE_ID = '0dfgfyjcgjaoto6c';

export interface BlobTokenMeta {
  present: boolean;
  format: 'rw' | 'client' | 'unknown';
  storeId: string | null;
  expectedStoreId: string;
  storeMatchesExpected: boolean | null;
}

const RW_TOKEN_MATCH_REGEX = /vercel_blob_rw_([a-zA-Z0-9]+)_([a-zA-Z0-9_-]{8,})/;
const CLIENT_TOKEN_MATCH_REGEX = /vercel_blob_client_[a-zA-Z0-9_-]+/;

/**
 * Normalizes a pasted BLOB_READ_WRITE_TOKEN secret by extracting the clean token
 * even if the user accidentally copied quotes ("..."), env prefix (BLOB_READ_WRITE_TOKEN=),
 * Bearer prefix, or trailing whitespace/newlines.
 */
export function normalizeBlobToken(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const rwMatch = RW_TOKEN_MATCH_REGEX.exec(trimmed);
  if (rwMatch) {
    return rwMatch[0];
  }

  const clientMatch = CLIENT_TOKEN_MATCH_REGEX.exec(trimmed);
  if (clientMatch) {
    return clientMatch[0];
  }

  const stripped = trimmed
    .replace(/^(?:export\s+)?BLOB_READ_WRITE_TOKEN\s*=\s*/i, '')
    .replace(/^Bearer\s+/i, '')
    .trim()
    .replace(/^[`"'“”‘’]+|[`"'“”‘’]+$/g, '')
    .trim();

  return stripped.length > 0 ? stripped : null;
}

/**
 * Extracts strictly non-secret token metadata (never returns or exposes the token secret).
 */
export function inspectBlobTokenMeta(raw: unknown): BlobTokenMeta {
  const normalized = normalizeBlobToken(raw);
  if (!normalized) {
    return {
      present: false,
      format: 'unknown',
      storeId: null,
      expectedStoreId: EXPECTED_BLOB_STORE_ID,
      storeMatchesExpected: null,
    };
  }

  const rwMatch = new RegExp(`^${RW_TOKEN_MATCH_REGEX.source}$`).exec(normalized);
  if (rwMatch) {
    const storeId = rwMatch[1].toLowerCase();
    return {
      present: true,
      format: 'rw',
      storeId,
      expectedStoreId: EXPECTED_BLOB_STORE_ID,
      storeMatchesExpected: storeId === EXPECTED_BLOB_STORE_ID,
    };
  }

  if (normalized.startsWith('vercel_blob_client_')) {
    return {
      present: true,
      format: 'client',
      storeId: null,
      expectedStoreId: EXPECTED_BLOB_STORE_ID,
      storeMatchesExpected: false,
    };
  }

  return {
    present: true,
    format: 'unknown',
    storeId: null,
    expectedStoreId: EXPECTED_BLOB_STORE_ID,
    storeMatchesExpected: false,
  };
}

export interface BlobWarehouseItem {
  url: string;
  downloadUrl: string;
  storageUrl: string;
  access: BlobAccessLevel;
  pathname: string;
  fileName: string;
  extension: string;
  size: number;
  uploadedAt: string;
  kind: BlobItemKind;
  suggestedTitle: string;
  suggestedSlug: string;
  suggestedPlatforms: PlatformId[];
}

const IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif']);
const VIDEO_EXTS = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogg']);
const ARCHIVE_EXTS = new Set(['zip', 'tar', 'gz', 'rar', '7z']);
const PACKAGE_EXTS = new Set([
  'apk',
  'aab',
  'ipa',
  'dmg',
  'pkg',
  'exe',
  'msi',
  'appimage',
  'deb',
  'wasm',
  'html',
  'json',
]);

export function sanitizeBlobPath(rawFilename: string, rawFolder = 'apps'): string {
  const cleanFolder = rawFolder
    .replace(/\\/g, '/')
    .replace(/\.\./g, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .slice(0, 48);

  const baseName = rawFilename
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    ?.replace(/\.\./g, '')
    .replace(/[^\w.\-\u0600-\u06FF]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 110);

  const safeFile = baseName && baseName.length > 0 ? baseName : `artifact-${Date.now()}`;
  return cleanFolder ? `${cleanFolder}/${safeFile}` : safeFile;
}

export function sanitizeBlobPrefix(rawPrefix: unknown): string | undefined {
  if (typeof rawPrefix !== 'string') return undefined;
  const cleaned = rawPrefix
    .trim()
    .replace(/\\/g, '/')
    .replace(/\.\./g, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\/+/g, '/')
    .replace(/^\/+/, '')
    .slice(0, 80);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function isAllowedVercelBlobUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return host.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export function isPrivateVercelBlobUrl(rawUrl: unknown): boolean {
  if (!isAllowedVercelBlobUrl(rawUrl)) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.hostname.toLowerCase().endsWith('.private.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export function buildProxyBlobFileUrl(
  pathname: string,
  options?: { download?: boolean }
): string {
  const cleanPath = pathname.replace(/^\/+/, '');
  const base = `/api/blob/file?pathname=${encodeURIComponent(cleanPath)}`;
  return options?.download ? `${base}&download=1` : base;
}

export function inferExtension(pathname: string): string {
  const cleanPath = pathname.split('?')[0] || '';
  const name = cleanPath.split('/').pop() || '';
  const dotIdx = name.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx === name.length - 1) return '';
  return name.slice(dotIdx + 1).toLowerCase();
}

export function inferBlobKind(extension: string): BlobItemKind {
  if (IMAGE_EXTS.has(extension)) return 'image';
  if (VIDEO_EXTS.has(extension)) return 'video';
  if (ARCHIVE_EXTS.has(extension)) return 'archive';
  if (PACKAGE_EXTS.has(extension)) return 'package';
  return 'document';
}

export function inferPlatformsFromExtension(extension: string): PlatformId[] {
  switch (extension) {
    case 'apk':
    case 'aab':
      return ['android'];
    case 'ipa':
      return ['ios'];
    case 'dmg':
    case 'pkg':
      return ['macos'];
    case 'html':
    case 'wasm':
      return ['web'];
    default:
      return ['web'];
  }
}

export function formatSuggestedTitle(pathname: string): string {
  const rawName = (pathname.split('/').pop() || 'App').replace(/\.[^.]+$/, '');
  const withoutBuildTag = rawName.replace(/[-_]?v?\d+(\.\d+)*$/i, '');
  const words = (withoutBuildTag || rawName)
    .replace(/[-_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'Family App';
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export function formatSuggestedSlug(pathname: string): string {
  const rawName = (pathname.split('/').pop() || 'app').replace(/\.[^.]+$/, '');
  const slug = rawName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || `app-${Date.now().toString(36)}`;
}

export function toBlobWarehouseItem(raw: {
  url: string;
  downloadUrl: string;
  pathname: string;
  size: number;
  uploadedAt: Date | string;
}): BlobWarehouseItem {
  const fileName = raw.pathname.split('/').pop() || raw.pathname;
  const extension = inferExtension(raw.pathname);
  const kind = inferBlobKind(extension);
  const uploadedIso =
    raw.uploadedAt instanceof Date
      ? raw.uploadedAt.toISOString()
      : new Date(raw.uploadedAt).toISOString();

  const isPrivate = isPrivateVercelBlobUrl(raw.url);
  const access: BlobAccessLevel = isPrivate ? 'private' : 'public';
  const safeUrl = isPrivate ? buildProxyBlobFileUrl(raw.pathname) : raw.url;
  const safeDownloadUrl = isPrivate
    ? buildProxyBlobFileUrl(raw.pathname, { download: true })
    : raw.downloadUrl || raw.url;

  return {
    url: safeUrl,
    downloadUrl: safeDownloadUrl,
    storageUrl: raw.url,
    access,
    pathname: raw.pathname,
    fileName,
    extension,
    size: raw.size,
    uploadedAt: uploadedIso,
    kind,
    suggestedTitle: formatSuggestedTitle(raw.pathname),
    suggestedSlug: formatSuggestedSlug(raw.pathname),
    suggestedPlatforms: inferPlatformsFromExtension(extension),
  };
}

export function buildDraftFromBlobItem(item: BlobWarehouseItem): ApplicationDraftInput {
  const uniqueSlug = item.suggestedSlug;
  const isImage = item.kind === 'image';
  const isVideo = item.kind === 'video';
  return {
    id: `blob-${uniqueSlug}-${Date.now().toString(36).slice(-4)}`,
    slug: uniqueSlug,
    nameEn: item.suggestedTitle,
    nameAr: item.suggestedTitle,
    taglineEn: `Imported release (${item.fileName})`,
    taglineAr: `تطبيق مستورد من مستودع الملفات (${item.fileName})`,
    descriptionEn: `Application package hosted on Family Apps cloud storage (${item.pathname}).`,
    descriptionAr: `حزمة تطبيق مستضافة ومربوطة مباشرة بمستودع ملفات Family Apps (${item.pathname}).`,
    category: 'utility',
    status: 'published',
    platforms: item.suggestedPlatforms,
    featuresEn: ['Direct verified cloud release', 'Seamless Family Apps integration'],
    featuresAr: ['تحميل مباشر موثوق من المستودع', 'تكامل كامل مع منظومة Family Apps'],
    previewMode: 'notes',
    imageUrl: isImage ? item.url : '',
    downloadUrl: isImage || isVideo ? '' : item.downloadUrl || item.url,
    mediaImages: [],
    mediaVideos: isVideo
      ? [
          {
            url: item.url,
            titleEn: item.suggestedTitle,
            titleAr: item.suggestedTitle,
          },
        ]
      : [],
    postContentEn: '',
    postContentAr: '',
    isSampleEntry: false,
    featured: false,
    accentTone: 'emerald',
  };
}
