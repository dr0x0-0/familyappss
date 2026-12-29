import type { IncomingMessage, ServerResponse } from 'node:http';
import { probeBlobStoreHealth } from '../../src/server/blobStoreUtils';
import { authenticateOwner, getBlobToken, getBlobTokenDiagnostics, sendJson } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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
    sendJson(res, 200, {
      configured: false,
      reason: 'missing_token',
      tokenMeta,
    });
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

  sendJson(res, 200, {
    configured: true,
    access: health.access,
    tokenMeta,
  });
}
