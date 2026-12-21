import type { PlatformId } from '../types/ecosystem';
import type { ApplicationDraftInput } from '../utils/ownerPortal';

export type BlobItemKind = 'package' | 'image' | 'video' | 'archive' | 'document';

export interface BlobWarehouseItem {
  url: string;
  downloadUrl: string;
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

  return {
    url: raw.url,
    downloadUrl: raw.downloadUrl || raw.url,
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
