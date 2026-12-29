import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { del, list, put } from '@vercel/blob';
import { createRequireOwnerMiddleware } from './src/server/firebaseAuthVerify';
import {
  isAllowedVercelBlobUrl,
  sanitizeBlobPath,
  sanitizeBlobPrefix,
  toBlobWarehouseItem,
} from './src/server/blobHelpers';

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
  const token = (process.env.BLOB_READ_WRITE_TOKEN || '').trim();
  return token.length > 0 ? token : null;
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

  // Owner-protected Vercel Blob store status check (never exposes the token)
  app.get('/api/blob/status', requireOwner, (_req: Request, res: Response) => {
    const token = getBlobToken();
    res.json({ configured: Boolean(token) });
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

      const blobs = result.blobs.map((b) => toBlobWarehouseItem(b));
      res.json({
        configured: true,
        blobs,
        cursor: result.cursor ?? null,
        hasMore: Boolean(result.hasMore),
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to list Vercel Blob store',
      });
    }
  });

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
      const contentTypeHeader =
        typeof req.headers['content-type'] === 'string' &&
        req.headers['content-type'] !== 'application/octet-stream'
          ? req.headers['content-type']
          : undefined;

      try {
        const uploaded = await put(safePath, req.body, {
          access: 'public',
          token,
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: contentTypeHeader,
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

  // Owner-protected deletion of a specific Vercel Blob object URL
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

      const body = req.body as { url?: unknown } | undefined;
      const targetUrl = body?.url;

      if (!isAllowedVercelBlobUrl(targetUrl)) {
        res.status(400).json({ error: 'Invalid or disallowed Vercel Blob URL.' });
        return;
      }

      try {
        await del(targetUrl, { token });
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
