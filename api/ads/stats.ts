import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  fetchAdsterraStats,
  getAdsterraApiKey,
  isValidStatsDate,
  parsePositiveIntParam,
  sanitizeGroupBy,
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
  const url = getRequestUrl(req);
  const today = new Date();
  const defaultFinish = today.toISOString().slice(0, 10);
  const weekAgo = new Date(today.getTime() - 6 * 86_400_000).toISOString().slice(0, 10);

  const rawStart = url.searchParams.get('start_date');
  const rawFinish = url.searchParams.get('finish_date');
  const startDate = isValidStatsDate(rawStart) ? rawStart.trim() : weekAgo;
  const finishDate = isValidStatsDate(rawFinish) ? rawFinish.trim() : defaultFinish;
  const groupBy = sanitizeGroupBy(url.searchParams.get('group_by'));
  const domainId = parsePositiveIntParam(url.searchParams.get('domain'));
  const placementId = parsePositiveIntParam(url.searchParams.get('placement'));

  if (!apiKey) {
    sendJson(res, 200, {
      configured: false,
      provider: 'unconfigured',
      startDate,
      finishDate,
      groupBy,
      rows: [],
      summary: { impressions: 0, clicks: 0, ctr: 0, cpm: 0, revenue: 0 },
      note: 'ADSTERRA_API_KEY is not configured on the server. Add your real Adsterra Publisher API token to environment variables to fetch live statistics.',
    });
    return;
  }

  if (startDate > finishDate) {
    sendJson(res, 400, { error: 'start_date must be before or equal to finish_date.' });
    return;
  }

  try {
    const stats = await fetchAdsterraStats(apiKey, {
      startDate,
      finishDate,
      groupBy,
      domainId,
      placementId,
    });
    sendJson(res, 200, stats);
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode;
    sendJson(res, statusCode && statusCode >= 400 && statusCode < 500 ? statusCode : 502, {
      configured: true,
      provider: 'adsterra',
      startDate,
      finishDate,
      groupBy,
      rows: [],
      summary: { impressions: 0, clicks: 0, ctr: 0, cpm: 0, revenue: 0 },
      error: err instanceof Error ? err.message : 'Failed to fetch statistics from Adsterra API.',
    });
  }
}
