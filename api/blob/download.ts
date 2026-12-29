import type { IncomingMessage, ServerResponse } from 'node:http';
import { issueSignedToken, list, presignUrl } from '@vercel/blob';
import { resolveBlobFileDeliveryUrl } from '../../src/server/blobStoreUtils';
import { getBlobToken, getRequestUrl } from '../_shared';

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
    // 1) Try exact configured store pathname (works seamlessly on both private and public stores)
    const direct = await resolveBlobFileDeliveryUrl({
      pathname: entry.privatePathname,
      token,
      method,
      download: true,
    });
    if (direct?.redirectUrl) {
      return direct.redirectUrl;
    }

    // 2) Dynamically locate matching .apk in whichever folder the owner placed it inside the connected store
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

    // 3) Presign attempt directly for private stores if head() was unavailable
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

function sendHtmlNotice(res: ServerResponse, status: number, slug: string): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>تنزيل الحزمة — Family Apps</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#faf8f2;color:#14281f;margin:0;padding:32px;display:flex;min-height:100vh;align-items:center;justify-content:center}
    .card{max-width:520px;background:#fff;border:1px solid #dfd7c6;border-radius:16px;padding:28px;line-height:1.8}
    h1{font-size:1.25rem;margin:0 0 12px;color:#174d38}
    p{font-size:.95rem;color:#4a5a52;margin:0 0 18px}
    a{display:inline-block;background:#174d38;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:600;font-size:.9rem}
  </style>
</head>
<body>
  <div class="card">
    <h1>حزمة التطبيق قيد إعادة التفعيل العام</h1>
    <p>ملف التثبيت (${slug}) مخزّن حالياً داخل مخزن خاص يتطلب ربط تصريح التخزين في الخادم أو رفع الحزمة داخل مستودع Vercel Blob الجديد.</p>
    <a href="/?app=${encodeURIComponent(slug)}">العودة إلى صفحة التطبيق</a>
  </div>
</body>
</html>`);
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    res.end('Method not allowed');
    return;
  }

  const url = getRequestUrl(req);
  const rawSlug = (url.searchParams.get('app') || '').trim().toLowerCase();
  if (!rawSlug || !(rawSlug in APK_ASSET_MAP)) {
    sendHtmlNotice(res, 404, rawSlug || 'app');
    return;
  }

  const token = getBlobToken();
  const redirectUrl = await resolveApkDownloadRedirect(rawSlug, token, req.method);

  if (!redirectUrl) {
    sendHtmlNotice(res, 503, rawSlug);
    return;
  }

  res.statusCode = 302;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Location', redirectUrl);
  res.end();
}
