import type { IncomingMessage, ServerResponse } from 'node:http';
import { del, list } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import {
  isAllowedVercelBlobUrl,
  sanitizeBlobPrefix,
  toBlobWarehouseItem,
} from '../../src/server/blobHelpers';
import {
  classifyBlobError,
  detectStoreAccessFromBlobs,
  probeBlobStoreHealth,
  resolveBlobFileDeliveryUrl,
  sanitizeLookupPathname,
} from '../../src/server/blobStoreUtils';
import { APK_ASSET_MAP, resolveApkDownloadRedirect } from '../../src/server/apkDownloadHelpers';
import {
  authenticateOwner,
  getBlobToken,
  getBlobTokenDiagnostics,
  getRequestUrl,
  readJsonBody,
  sendJson,
} from '../_shared';

function resolveAction(url: URL): string {
  const fromQuery = (url.searchParams.get('action') || '').trim().toLowerCase();
  if (fromQuery) return fromQuery;
  const parts = url.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  return (parts[parts.length - 1] || '').toLowerCase();
}

function sendDownloadHtmlNotice(res: ServerResponse, status: number, slug: string): void {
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
  const url = getRequestUrl(req);
  const action = resolveAction(url);

  if (action === 'download') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      res.statusCode = 405;
      res.end('Method not allowed');
      return;
    }
    const rawSlug = (url.searchParams.get('app') || '').trim().toLowerCase();
    if (!rawSlug || !(rawSlug in APK_ASSET_MAP)) {
      sendDownloadHtmlNotice(res, 404, rawSlug || 'app');
      return;
    }
    const token = getBlobToken();
    const redirectUrl = await resolveApkDownloadRedirect(rawSlug, token, req.method);
    if (!redirectUrl) {
      sendDownloadHtmlNotice(res, 503, rawSlug);
      return;
    }
    res.statusCode = 302;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', redirectUrl);
    res.end();
    return;
  }

  if (action === 'file') {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      res.statusCode = 405;
      res.end('Method not allowed');
      return;
    }
    const token = getBlobToken();
    if (!token) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end('Vercel Blob token is not configured on the server.');
      return;
    }
    const rawPathname = url.searchParams.get('pathname') || url.searchParams.get('path') || '';
    const wantDownload =
      url.searchParams.get('download') === '1' || url.searchParams.get('download') === 'true';
    const resolved = await resolveBlobFileDeliveryUrl({
      pathname: rawPathname,
      token,
      method: req.method,
      download: wantDownload,
    });
    if (!resolved) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.end('Blob file not found or pathname disallowed.');
      return;
    }
    res.statusCode = 302;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', resolved.redirectUrl);
    res.end();
    return;
  }

  if (action === 'status') {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    const owner = await authenticateOwner(req, res);
    if (!owner) return;

    const token = getBlobToken();
    const tokenMeta = getBlobTokenDiagnostics();
    if (!token) {
      sendJson(res, 200, { configured: false, reason: 'missing_token', tokenMeta });
      return;
    }

    const health = await probeBlobStoreHealth(token);
    if (!health.valid) {
      sendJson(res, 200, {
        configured: false,
        access: 'unknown',
        reason: health.errorKind === 'upstream_error' ? 'api_unavailable' : 'invalid_token',
        tokenErrorKind: health.errorKind,
        tokenMeta,
      });
      return;
    }
    sendJson(res, 200, { configured: true, access: health.access, tokenMeta });
    return;
  }

  if (action === 'list') {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    const owner = await authenticateOwner(req, res);
    if (!owner) return;

    const token = getBlobToken();
    if (!token) {
      sendJson(res, 200, {
        configured: false,
        blobs: [],
        cursor: null,
        hasMore: false,
        reason: 'missing_token',
        tokenMeta: getBlobTokenDiagnostics(),
      });
      return;
    }

    try {
      const prefix = sanitizeBlobPrefix(url.searchParams.get('prefix'));
      const rawCursor = (url.searchParams.get('cursor') || '').trim();
      const cursor = rawCursor.length > 0 ? rawCursor : undefined;
      const requestedLimit = Number(url.searchParams.get('limit'));
      const limit = Number.isFinite(requestedLimit)
        ? Math.min(200, Math.max(1, Math.floor(requestedLimit)))
        : 100;

      const result = await list({ token, prefix, cursor, limit });
      const access = detectStoreAccessFromBlobs(result.blobs);
      const blobs = result.blobs.map((b) => toBlobWarehouseItem(b));
      sendJson(res, 200, {
        configured: true,
        access,
        blobs,
        cursor: result.cursor ?? null,
        hasMore: Boolean(result.hasMore),
        tokenMeta: getBlobTokenDiagnostics(),
      });
    } catch (err) {
      const errorKind = classifyBlobError(err);
      if (errorKind && errorKind !== 'upstream_error') {
        sendJson(res, 200, {
          configured: false,
          access: 'unknown',
          blobs: [],
          cursor: null,
          hasMore: false,
          reason: 'invalid_token',
          tokenErrorKind: errorKind,
          tokenMeta: getBlobTokenDiagnostics(),
        });
        return;
      }
      sendJson(res, 502, {
        error: err instanceof Error ? err.message : 'Failed to list Vercel Blob store',
      });
    }
    return;
  }

  if (action === 'client-upload') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    const token = getBlobToken();
    if (!token) {
      sendJson(res, 503, {
        error: 'Vercel Blob token (BLOB_READ_WRITE_TOKEN) is not configured on the server.',
      });
      return;
    }
    let body: HandleUploadBody | null = null;
    try {
      body = (await readJsonBody(req, 128 * 1024)) as HandleUploadBody | null;
    } catch {
      sendJson(res, 400, { error: 'Invalid upload request payload.' });
      return;
    }
    if (!body || typeof body.type !== 'string') {
      sendJson(res, 400, { error: 'Invalid client upload payload.' });
      return;
    }
    if (body.type === 'blob.generate-client-token') {
      const owner = await authenticateOwner(req, res);
      if (!owner) return;
    } else {
      sendJson(res, 400, { error: 'Unsupported client upload event type.' });
      return;
    }

    try {
      const result = await handleUpload({
        token,
        request: req,
        body,
        onBeforeGenerateToken: async (pathname) => {
          const safePath = sanitizeLookupPathname(pathname);
          if (!safePath) {
            throw new Error('Invalid destination pathname for upload.');
          }
          return {
            allowOverwrite: true,
            addRandomSuffix: false,
            maximumSizeInBytes: 512 * 1024 * 1024,
          };
        },
      });
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 400, {
        error: err instanceof Error ? err.message : 'Failed to generate client upload token.',
      });
    }
    return;
  }

  if (action === 'item') {
    if (req.method !== 'DELETE') {
      res.setHeader('Allow', 'DELETE');
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    const owner = await authenticateOwner(req, res);
    if (!owner) return;

    const token = getBlobToken();
    if (!token) {
      sendJson(res, 503, {
        error: 'Vercel Blob token (BLOB_READ_WRITE_TOKEN) is not configured on the server.',
      });
      return;
    }

    let body: Record<string, unknown> | null;
    try {
      body = await readJsonBody(req, 64 * 1024);
    } catch {
      sendJson(res, 400, { error: 'Invalid request payload.' });
      return;
    }

    const rawUrl = body?.url;
    const rawPathname = body?.pathname;
    let deleteTarget: string | null = null;
    if (isAllowedVercelBlobUrl(rawUrl)) {
      deleteTarget = rawUrl;
    } else {
      const safePath = sanitizeLookupPathname(rawPathname);
      if (safePath) {
        deleteTarget = safePath;
      } else if (typeof rawUrl === 'string' && rawUrl.startsWith('/api/blob/file')) {
        try {
          const parsed = new URL(rawUrl, 'https://familyappss.vercel.app');
          const extracted = sanitizeLookupPathname(parsed.searchParams.get('pathname'));
          if (extracted) deleteTarget = extracted;
        } catch {
          // Ignore malformed relative url
        }
      }
    }

    if (!deleteTarget) {
      sendJson(res, 400, { error: 'Invalid or disallowed Vercel Blob URL or pathname.' });
      return;
    }

    try {
      await del(deleteTarget, { token });
      sendJson(res, 200, { deleted: true });
    } catch (err) {
      sendJson(res, 502, {
        error: err instanceof Error ? err.message : 'Failed to delete item from Vercel Blob',
      });
    }
    return;
  }

  sendJson(res, 404, { error: 'Unknown blob endpoint action.' });
}
