import type { IncomingMessage, ServerResponse } from 'node:http';
import { del } from '@vercel/blob';
import { isAllowedVercelBlobUrl } from '../../src/server/blobHelpers';
import { authenticateOwner, getBlobToken, readJsonBody, sendJson } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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

  const targetUrl = body?.url;
  if (!isAllowedVercelBlobUrl(targetUrl)) {
    sendJson(res, 400, { error: 'Invalid or disallowed Vercel Blob URL.' });
    return;
  }

  try {
    await del(targetUrl, { token });
    sendJson(res, 200, { deleted: true });
  } catch (err) {
    sendJson(res, 502, {
      error: err instanceof Error ? err.message : 'Failed to delete item from Vercel Blob',
    });
  }
}
