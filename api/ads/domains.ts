import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchAdsterraDomains, getAdsterraApiKey } from '../../src/server/adsterraService';
import { authenticateOwner, sendJson } from '../_shared';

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
      domains: [],
      error: 'ADSTERRA_API_KEY is not configured on the server.',
    });
    return;
  }

  try {
    const domains = await fetchAdsterraDomains(apiKey);
    sendJson(res, 200, { configured: true, provider: 'adsterra', domains });
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode;
    sendJson(res, statusCode && statusCode >= 400 && statusCode < 500 ? statusCode : 502, {
      configured: true,
      provider: 'adsterra',
      domains: [],
      error: err instanceof Error ? err.message : 'Failed to fetch domains from Adsterra API.',
    });
  }
}
