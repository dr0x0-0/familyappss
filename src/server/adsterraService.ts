import { ADSTERRA_API_BASE_URL, ADSTERRA_NETWORK_LIMITATIONS } from '../utils/adNetwork';
import type {
  AdNetworkApiStatus,
  AdNetworkDomain,
  AdNetworkPlacement,
  AdStatsResponse,
  AdStatsRow,
  AdStatsSummary,
} from '../types/adNetwork';

const DATE_RE = /^20\d{2}-\d{2}-\d{2}$/;
const ALLOWED_GROUP_BY = new Set(['date', 'placement', 'domain', 'country']);

export function getAdsterraApiKey(): string | null {
  const raw = process.env.ADSTERRA_API_KEY;
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return trimmed.length >= 8 ? trimmed : null;
}

export function getAdNetworkApiStatus(): AdNetworkApiStatus {
  const apiKeyPresent = Boolean(getAdsterraApiKey());
  return {
    configured: apiKeyPresent,
    provider: apiKeyPresent ? 'adsterra' : 'unconfigured',
    apiKeyPresent,
    baseUrl: ADSTERRA_API_BASE_URL,
    limitations: [...ADSTERRA_NETWORK_LIMITATIONS],
  };
}

export function isValidStatsDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!DATE_RE.test(trimmed)) return false;
  const parsed = Date.parse(`${trimmed}T00:00:00Z`);
  return !Number.isNaN(parsed);
}

export function sanitizeGroupBy(value: unknown): string {
  if (typeof value !== 'string') return 'date';
  const normalized = value.trim().toLowerCase();
  return ALLOWED_GROUP_BY.has(normalized) ? normalized : 'date';
}

export function parsePositiveIntParam(value: unknown): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0 || n > 999_999_999) return null;
  return n;
}

function toSafeNumber(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

async function adsterraGetJson(
  path: string,
  apiKey: string,
  query?: Record<string, string | number | undefined>
): Promise<unknown> {
  const url = new URL(`${ADSTERRA_API_BASE_URL}${path}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== '') {
        url.searchParams.set(k, String(v));
      }
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'X-API-Key': apiKey,
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = `Adsterra API returned HTTP ${res.status}`;
      try {
        const text = await res.text();
        if (text && text.length < 300) {
          detail = `${detail}: ${text}`;
        }
      } catch {
        // Ignore body read failures
      }
      const err = new Error(detail);
      (err as Error & { statusCode?: number }).statusCode = res.status;
      throw err;
    }

    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchAdsterraDomains(apiKey: string): Promise<AdNetworkDomain[]> {
  const json = (await adsterraGetJson('/domains.json', apiKey)) as {
    items?: unknown[];
  };
  const items = Array.isArray(json?.items) ? json.items : Array.isArray(json) ? json : [];
  return items
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = toSafeNumber(r.id);
      const title = typeof r.title === 'string' ? r.title.trim() : '';
      if (!id || !title) return null;
      return { id, title };
    })
    .filter((d): d is AdNetworkDomain => d !== null);
}

export async function fetchAdsterraPlacements(
  apiKey: string,
  domainId?: number | null
): Promise<AdNetworkPlacement[]> {
  const endpoint = domainId ? `/domain/${domainId}/placements.json` : '/placements.json';
  const json = (await adsterraGetJson(endpoint, apiKey)) as {
    items?: unknown[];
  };
  const items = Array.isArray(json?.items) ? json.items : Array.isArray(json) ? json : [];
  return items
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const id = toSafeNumber(r.id);
      const domain_id = toSafeNumber(r.domain_id);
      const title = typeof r.title === 'string' ? r.title.trim() : '';
      if (!id) return null;
      return { id, domain_id, title: title || `Placement ${id}` };
    })
    .filter((p): p is AdNetworkPlacement => p !== null);
}

export function summarizeAdStats(rows: AdStatsRow[]): AdStatsSummary {
  let impressions = 0;
  let clicks = 0;
  let revenue = 0;
  for (const row of rows) {
    impressions += row.impressions;
    clicks += row.clicks;
    revenue += row.revenue;
  }
  const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
  const cpm = impressions > 0 ? Number(((revenue / impressions) * 1000).toFixed(3)) : 0;
  return {
    impressions,
    clicks,
    ctr,
    cpm,
    revenue: Number(revenue.toFixed(4)),
  };
}

export async function fetchAdsterraStats(
  apiKey: string,
  params: {
    startDate: string;
    finishDate: string;
    groupBy: string;
    domainId?: number | null;
    placementId?: number | null;
  }
): Promise<AdStatsResponse> {
  const query: Record<string, string | number | undefined> = {
    start_date: params.startDate,
    finish_date: params.finishDate,
    'group_by[]': params.groupBy,
    domain: params.domainId ?? undefined,
    placement: params.placementId ?? undefined,
  };

  const json = (await adsterraGetJson('/stats.json', apiKey, query)) as {
    items?: unknown[];
  };
  const items = Array.isArray(json?.items) ? json.items : [];

  const rows: AdStatsRow[] = items
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const r = item as Record<string, unknown>;
      const impressions = toSafeNumber(r.impression ?? r.impressions);
      const clicks = toSafeNumber(r.clicks);
      const rawCtr = toSafeNumber(r.ctr);
      const rawCpm = toSafeNumber(r.cpm);
      const revenue = toSafeNumber(r.revenue);
      const row: AdStatsRow = {
        impressions,
        clicks,
        ctr: rawCtr,
        cpm: rawCpm,
        revenue,
      };
      if (typeof r.date === 'string') row.date = r.date;
      if (r.placement !== undefined) row.placement = toSafeNumber(r.placement);
      if (r.domain !== undefined) row.domain = toSafeNumber(r.domain);
      if (typeof r.country === 'string') row.country = r.country;
      return row;
    })
    .filter((row): row is AdStatsRow => row !== null);

  return {
    configured: true,
    provider: 'adsterra',
    startDate: params.startDate,
    finishDate: params.finishDate,
    groupBy: params.groupBy,
    rows,
    summary: summarizeAdStats(rows),
  };
}
