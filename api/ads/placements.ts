import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  fetchAdsterraPlacements,
  getAdsterraApiKey,
  parsePositiveIntParam,
} from '../../src/server/adsterraService';
import { authenticateOwner, getRequestUrl, sendJson } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const owner = await authenticateOwner(req, res);
  if (!owner) return;

  const apiKey = getAdsterraApiKey();
  if (!apiKey) {
    sendJson(res, 503, {
      configured: false,
      provider: 'unconfigured',
      placements: [],
      error: 'ADSTERRA_API_KEY is not configured on the server.',
    });
    return;
  }

  const url = getRequestUrl(req);
  const domainId = parsePositiveIntParam(url.searchParams.get('domain'));

  try {
    const placements = await fetchAdsterraPlacements(apiKey, domainId);
    sendJson(res, 200, { configured: true, provider: 'adsterra', placements });
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode;
    sendJson(res, statusCode && statusCode >= 400 && statusCode < 500 ? statusCode : 502, {
      configured: true,
      provider: 'adsterra',
      placements: [],
      error: err instanceof Error ? err.message : 'Failed to fetch placements from Adsterra API.',
    });
  }
}
