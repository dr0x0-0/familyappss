import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { sanitizeLookupPathname } from '../../src/server/blobStoreUtils';
import { authenticateOwner, getBlobToken, readJsonBody, sendJson } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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
          maximumSizeInBytes: 512 * 1024 * 1024, // 512 MB max
        };
      },
    });

    sendJson(res, 200, result);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Failed to generate client upload token.',
    });
  }
}
