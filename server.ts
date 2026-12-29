import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { del, list } from '@vercel/blob';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { createRequireOwnerMiddleware } from './src/server/firebaseAuthVerify';
import {
  inspectBlobTokenMeta,
  isAllowedVercelBlobUrl,
  normalizeBlobToken,
  sanitizeBlobPath,
  sanitizeBlobPrefix,
  toBlobWarehouseItem,
  type BlobTokenMeta,
} from './src/server/blobHelpers';
import {
  classifyBlobError,
  detectStoreAccessFromBlobs,
  probeBlobStoreHealth,
  putBlobAutoAccess,
  resolveBlobFileDeliveryUrl,
  sanitizeLookupPathname,
} from './src/server/blobStoreUtils';
import { APK_ASSET_MAP, resolveApkDownloadRedirect } from './api/blob/download';

const PORT = 3000;
const OWNER_EMAIL = 'melsir025@gmail.com';
const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

function loadFirebaseProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    if (parsed.projectId && typeof parsed.projectId === 'string') {
      return parsed.projectId;
    }
  } catch {
    // Fallback below if config is missing
  }
  return process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0718629174';
}

function getBlobToken(): string | null {
  return normalizeBlobToken(process.env.BLOB_READ_WRITE_TOKEN);
}

function getBlobTokenDiagnostics(): BlobTokenMeta {
  return inspectBlobTokenMeta(process.env.BLOB_READ_WRITE_TOKEN);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const firebaseProjectId = loadFirebaseProjectId();
  const requireOwner = createRequireOwnerMiddleware(firebaseProjectId, OWNER_EMAIL);

  // Healthcheck (non-sensitive)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public allowlisted APK download resolver (supports fresh presigned URLs or public fallbacks)
  app.get('/api/blob/download', async (req: Request, res: Response) => {
    const rawSlug = typeof req.query.app === 'string' ? req.query.app.trim().toLowerCase() : '';
    if (!rawSlug || !(rawSlug in APK_ASSET_MAP)) {
      res.status(404).type('text/plain; charset=utf-8').send('Unknown APK package');
      return;
    }

    const redirectUrl = await resolveApkDownloadRedirect(rawSlug, getBlobToken(), req.method);
    if (!redirectUrl) {
      res
        .status(503)
        .type('text/html; charset=utf-8')
        .send(
          `<html lang="ar" dir="rtl"><body style="font-family:system-ui;padding:32px"><h2>حزمة التطبيق قيد إعادة التفعيل العام</h2><p>ملف التثبيت (${rawSlug}) مخزن حالياً في مخزن خاص ويتطلب ربط تصريح التخزين في الخادم أو رفع الحزمة داخل مستودع Vercel Blob الجديد.</p><p><a href="/?app=${encodeURIComponent(rawSlug)}">العودة إلى صفحة التطبيق</a></p></body></html>`
        );
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, redirectUrl);
  });

  // Public resolver for any private or public file inside the Vercel Blob store (mints fresh presigned URLs)
  app.get('/api/blob/file', async (req: Request, res: Response) => {
    const token = getBlobToken();
    if (!token) {
      res.status(503).type('text/plain; charset=utf-8').send('Vercel Blob token is not configured.');
      return;
    }

    const rawPathname =
      typeof req.query.pathname === 'string'
        ? req.query.pathname
        : typeof req.query.path === 'string'
          ? req.query.path
          : '';
    const wantDownload = req.query.download === '1' || req.query.download === 'true';

    const resolved = await resolveBlobFileDeliveryUrl({
      pathname: rawPathname,
      token,
      method: req.method,
      download: wantDownload,
    });

    if (!resolved) {
      res.status(404).type('text/plain; charset=utf-8').send('Blob file not found or disallowed.');
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, resolved.redirectUrl);
  });

  // Owner-protected Vercel Blob store status check (never exposes the token)
  app.get('/api/blob/status', requireOwner, async (_req: Request, res: Response) => {
    const token = getBlobToken();
    const tokenMeta = getBlobTokenDiagnostics();
    if (!token) {
      res.json({
        configured: false,
        reason: 'missing_token',
        tokenMeta,
      });
      return;
    }

    const health = await probeBlobStoreHealth(token);
    if (!health.valid) {
      res.json({
        configured: false,
        access: 'unknown',
        reason: health.errorKind === 'upstream_error' ? 'api_unavailable' : 'invalid_token',
        tokenErrorKind: health.errorKind,
        tokenMeta,
      });
      return;
    }

    res.json({ configured: true, access: health.access, tokenMeta });
  });

  // Owner-protected list of files in the owner's Vercel Blob store
  app.get('/api/blob/list', requireOwner, async (req: Request, res: Response) => {
    const token = getBlobToken();
    if (!token) {
      res.json({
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
      const prefix = sanitizeBlobPrefix(req.query.prefix);
      const cursor =
        typeof req.query.cursor === 'string' && req.query.cursor.trim().length > 0
          ? req.query.cursor.trim()
          : undefined;
      const requestedLimit = Number(req.query.limit);
      const limit = Number.isFinite(requestedLimit)
        ? Math.min(200, Math.max(1, Math.floor(requestedLimit)))
        : 100;

      const result = await list({
        token,
        prefix,
        cursor,
        limit,
      });

      const access = detectStoreAccessFromBlobs(result.blobs);
      const blobs = result.blobs.map((b) => toBlobWarehouseItem(b));
      res.json({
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
        res.json({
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

      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to list Vercel Blob store',
      });
    }
  });

  // Owner-protected client token generator for direct browser uploads (>4 MB APKs & videos)
  app.post(
    '/api/blob/client-upload',
    requireOwner,
    express.json({ limit: '128kb' }),
    async (req: Request, res: Response) => {
      const token = getBlobToken();
      if (!token) {
        res.status(503).json({
          error: 'Vercel Blob token (BLOB_READ_WRITE_TOKEN) is not configured on the server.',
        });
        return;
      }

      const body = req.body as HandleUploadBody | undefined;
      if (!body || body.type !== 'blob.generate-client-token') {
        res.status(400).json({ error: 'Unsupported client upload payload.' });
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
        res.json(result);
      } catch (err) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Failed to generate client upload token.',
        });
      }
    }
  );

  // Owner-protected file upload directly into Vercel Blob store
  app.post(
    '/api/blob/upload',
    requireOwner,
    express.raw({ type: '*/*', limit: MAX_UPLOAD_BYTES }),
    async (req: Request, res: Response) => {
      const token = getBlobToken();
      if (!token) {
        res.status(503).json({
          error: 'Vercel Blob token (BLOB_READ_WRITE_TOKEN) is not configured on the server.',
        });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: 'Upload payload is empty or invalid.' });
        return;
      }

      const rawFilename =
        typeof req.query.filename === 'string'
          ? req.query.filename
          : typeof req.headers['x-blob-filename'] === 'string'
            ? decodeURIComponent(req.headers['x-blob-filename'])
            : '';

      if (!rawFilename.trim()) {
        res.status(400).json({ error: 'Filename is required for upload.' });
        return;
      }

      const rawFolder = typeof req.query.folder === 'string' ? req.query.folder : 'apps';
      const safePath = sanitizeBlobPath(rawFilename, rawFolder);
      if (!sanitizeLookupPathname(safePath)) {
        res.status(400).json({ error: 'Invalid upload pathname.' });
        return;
      }

      const preferredRaw = typeof req.query.access === 'string' ? req.query.access : undefined;
      const preferredAccess =
        preferredRaw === 'private' || preferredRaw === 'public' ? preferredRaw : undefined;

      const contentTypeHeader =
        typeof req.headers['content-type'] === 'string' &&
        req.headers['content-type'] !== 'application/octet-stream'
          ? req.headers['content-type']
          : undefined;

      try {
        const uploaded = await putBlobAutoAccess({
          pathname: safePath,
          body: req.body,
          token,
          contentType: contentTypeHeader,
          preferredAccess,
        });

        res.status(201).json({
          item: toBlobWarehouseItem({
            url: uploaded.url,
            downloadUrl: uploaded.downloadUrl,
            pathname: uploaded.pathname,
            size: req.body.length,
            uploadedAt: new Date(),
          }),
        });
      } catch (err) {
        res.status(502).json({
          error: err instanceof Error ? err.message : 'Failed to upload file to Vercel Blob',
        });
      }
    }
  );

  // Owner-protected deletion of a specific Vercel Blob object URL or pathname
  app.delete(
    '/api/blob/item',
    requireOwner,
    express.json({ limit: '64kb' }),
    async (req: Request, res: Response) => {
      const token = getBlobToken();
      if (!token) {
        res.status(503).json({
          error: 'Vercel Blob token (BLOB_READ_WRITE_TOKEN) is not configured on the server.',
        });
        return;
      }

      const body = req.body as { url?: unknown; pathname?: unknown } | undefined;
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
            // Ignore invalid URL
          }
        }
      }

      if (!deleteTarget) {
        res.status(400).json({ error: 'Invalid or disallowed Vercel Blob URL or pathname.' });
        return;
      }

      try {
        await del(deleteTarget, { token });
        res.json({ deleted: true });
      } catch (err) {
        res.status(502).json({
          error: err instanceof Error ? err.message : 'Failed to delete item from Vercel Blob',
        });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
      plugins: [
        {
          name: 'disable-vite-client-ws-when-hmr-off',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs') || id === '/@vite/client') {
              return {
                code: code
                  .replace(
                    'transport.connect(createHMRHandler(handleMessage));',
                    '/* HMR/WS disabled in proxied dev mode */'
                  )
                  .replace(
                    'else throw new SendBeforeConnectError("send was called before connect");',
                    'else return;'
                  )
                  .replace(
                    'else throw new SendBeforeConnectError("invoke was called before connect");',
                    'else return;'
                  ),
                map: null,
              };
            }
            return null;
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const noCacheFiles = new Set([
      'index.html',
      'sw.js',
      'registerSW.js',
      'manifest.webmanifest',
      'version.json',
    ]);
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (noCacheFiles.has(path.basename(filePath))) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.use((_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Family Apps server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
