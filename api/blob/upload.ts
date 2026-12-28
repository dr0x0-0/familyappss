import type { IncomingMessage, ServerResponse } from 'node:http';
import { put } from '@vercel/blob';
import { sanitizeBlobPath, toBlobWarehouseItem } from '../../src/server/blobHelpers';
import {
  authenticateOwner,
  getBlobToken,
  getRequestUrl,
  MAX_SERVERLESS_UPLOAD_BYTES,
  readRawBody,
  sendJson,
} from '../_shared';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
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

  const url = getRequestUrl(req);
  const rawFilename =
    url.searchParams.get('filename') ||
    (typeof req.headers['x-blob-filename'] === 'string'
      ? decodeURIComponent(req.headers['x-blob-filename'])
      : '');

  if (!rawFilename.trim()) {
    sendJson(res, 400, { error: 'Filename is required for upload.' });
    return;
  }

  let body: Buffer;
  try {
    body = await readRawBody(req, MAX_SERVERLESS_UPLOAD_BYTES);
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode || 400;
    sendJson(res, statusCode, {
      error:
        statusCode === 413
          ? 'File exceeds the 4 MB serverless upload limit. Upload larger packages directly in Vercel Storage and refresh the warehouse.'
          : 'Failed to read upload payload.',
    });
    return;
  }

  if (body.length === 0) {
    sendJson(res, 400, { error: 'Upload payload is empty or invalid.' });
    return;
  }

  const rawFolder = url.searchParams.get('folder') || 'apps';
  const safePath = sanitizeBlobPath(rawFilename, rawFolder);
  const contentTypeHeader =
    typeof req.headers['content-type'] === 'string' &&
    req.headers['content-type'] !== 'application/octet-stream'
      ? req.headers['content-type']
      : undefined;

  try {
    const uploaded = await put(safePath, body, {
      access: 'public',
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: contentTypeHeader,
    });

    sendJson(res, 201, {
      item: toBlobWarehouseItem({
        url: uploaded.url,
        downloadUrl: uploaded.downloadUrl,
        pathname: uploaded.pathname,
        size: body.length,
        uploadedAt: new Date(),
      }),
    });
  } catch (err) {
    sendJson(res, 502, {
      error: err instanceof Error ? err.message : 'Failed to upload file to Vercel Blob',
    });
  }
}
