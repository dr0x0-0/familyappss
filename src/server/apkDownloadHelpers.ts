import { issueSignedToken, list, presignUrl } from '@vercel/blob';
import { resolveBlobFileDeliveryUrl } from './blobStoreUtils';

export interface ApkAssetConfig {
  slug: string;
  fileName: string;
  privatePathname: string;
  matchKeywords: string[];
  publicFallbackUrl?: string;
}

export const APK_ASSET_MAP: Record<string, ApkAssetConfig> = {
  wird: {
    slug: 'wird',
    fileName: 'WirdApp.apk',
    privatePathname: 'WIRD/WirdApp.apk',
    matchKeywords: ['wirdapp', 'wird', 'وِرد', 'ورد'],
    publicFallbackUrl: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk',
  },
  flash: {
    slug: 'flash',
    fileName: 'Flash-فلاش.apk',
    privatePathname: 'WIRD/Flash فلاش  (1).apk',
    matchKeywords: ['flash', 'فلاش'],
  },
  'my-stories': {
    slug: 'my-stories',
    fileName: 'My-Stories.apk',
    privatePathname: 'WIRD/My Stories .apk',
    matchKeywords: ['my stories', 'stories', 'mystories', 'قصصي'],
    publicFallbackUrl:
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/My%20Stories%20.apk',
  },
  'modern-calculator': {
    slug: 'modern-calculator',
    fileName: 'آلة-حاسبة-حديثة.apk',
    privatePathname: 'WIRD/آلة حاسبة حديثة1.apk',
    matchKeywords: ['modern-calculator', 'calculator', 'حاسبة'],
  },
  'motivation-dose': {
    slug: 'motivation-dose',
    fileName: 'جرعة-تحفيز.apk',
    privatePathname: 'WIRD/جرعة تحفيز .apk',
    matchKeywords: ['motivation', 'تحفيز', 'جرعة'],
    publicFallbackUrl:
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/%D8%AC%D8%B1%D8%B9%D8%A9%20%D8%AA%D8%AD%D9%81%D9%8A%D8%B2%20.apk',
  },
};

export async function resolveApkDownloadRedirect(
  slug: string,
  token: string | null,
  method = 'GET'
): Promise<string | null> {
  const entry = APK_ASSET_MAP[slug];
  if (!entry) return null;

  if (token) {
    const direct = await resolveBlobFileDeliveryUrl({
      pathname: entry.privatePathname,
      token,
      method,
      download: true,
    });
    if (direct?.redirectUrl) {
      return direct.redirectUrl;
    }

    try {
      const storeBlobs = await list({ token, limit: 150 });
      const matched = storeBlobs.blobs.find((b) => {
        const lower = b.pathname.toLowerCase();
        if (!lower.endsWith('.apk')) return false;
        return entry.matchKeywords.some((kw) => lower.includes(kw.toLowerCase()));
      });
      if (matched) {
        const foundResolved = await resolveBlobFileDeliveryUrl({
          pathname: matched.pathname,
          token,
          method,
          download: true,
        });
        if (foundResolved?.redirectUrl) {
          return foundResolved.redirectUrl;
        }
      }
    } catch {
      // Ignore list failure and attempt direct presign fallback
    }

    try {
      const validUntil = Date.now() + 30 * 60 * 1000;
      const issued = await issueSignedToken({
        token,
        pathname: entry.privatePathname,
        operations: ['get', 'head'],
        validUntil,
      });
      const signed = await presignUrl(issued, {
        operation: method === 'HEAD' ? 'head' : 'get',
        pathname: entry.privatePathname,
        access: 'private',
        validUntil,
      });
      if (signed.presignedUrl) {
        return signed.presignedUrl;
      }
    } catch {
      // Fall through to public fallback URL
    }
  }

  return entry.publicFallbackUrl ?? null;
}
