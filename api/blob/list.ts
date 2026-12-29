import type { IncomingMessage, ServerResponse } from 'node:http';
import { list } from '@vercel/blob';
import { sanitizeBlobPrefix, toBlobWarehouseItem } from '../../src/server/blobHelpers';
import { classifyBlobError, detectStoreAccessFromBlobs } from '../../src/server/blobStoreUtils';
import {
  authenticateOwner,
  getBlobToken,
  getBlobTokenDiagnostics,
  getRequestUrl,
  sendJson,
} from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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
    const url = getRequestUrl(req);
    const prefix = sanitizeBlobPrefix(url.searchParams.get('prefix'));
    const rawCursor = (url.searchParams.get('cursor') || '').trim();
    const cursor = rawCursor.length > 0 ? rawCursor : undefined;
    const requestedLimit = Number(url.searchParams.get('limit'));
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
}
