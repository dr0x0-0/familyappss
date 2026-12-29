import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolveBlobFileDeliveryUrl } from '../../src/server/blobStoreUtils';
import { getBlobToken, getRequestUrl } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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

  const url = getRequestUrl(req);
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
}
