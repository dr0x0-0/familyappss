import type {
  AdAffiliateLinkConfig,
  AdNetworkApiLimitation,
  AdNetworkConfigDoc,
  AdUnitConfig,
  AdUnitFormat,
  AdUnitPosition,
  BoostCpmSelfReportedStatus,
} from '../types/adNetwork';

/**
 * Domains permanently blocked across Family Apps for gambling, betting, adult (+18),
 * aggressive popunder/redirect networks, and the legacy hijacking scripts previously removed.
 */
export const ALWAYS_BLOCKED_AD_DOMAINS: readonly string[] = [
  'abscloud.org',
  'bauval.org',
  'asiafilm.org',
  'popads.net',
  'popcash.net',
  'propellerads.com',
  'exoclick.com',
  'juicyads.com',
  'trafficjunky.com',
  'hilltopads.com',
  'admaven.com',
  'galaksion.com',
  'clickadu.com',
  'adcash.com',
  'evadav.com',
  'richads.com',
  'pushground.com',
  '1xbet.com',
  'melbet.com',
  'mostbet.com',
  'parimatch.com',
  'bet365.com',
  'betway.com',
  'linebet.com',
];

const BLOCKED_CONTENT_PATH_PATTERN =
  /(?:^|[./?&=-])(casino|betting|gambling|1xbet|melbet|mostbet|parimatch|porn|xxx|nsfw|sex|adult|dating|hookup|popunder|smartlink|directlink|onclick|viagra)(?:$|[./?&=-])/i;

/**
 * Allowlisted official Adsterra display/native banner script hostnames.
 * Intentionally excludes arbitrary third-party redirect/popunder script hosts.
 */
const ALLOWED_ADSTERRA_HOST_PATTERN =
  /(?:^|\.)(highperformanceformat|topcreativeformat|effectivegatecpm|profitabledisplaynetwork|profitableratecpm|highcpmgate|adsterra)\.(com|net|org)$/i;

export const ADSTERRA_API_BASE_URL = 'https://api3.adsterratools.com/publisher';

export function isBlockedAdUrl(url: string): boolean {
  const normalized = url.trim().toLowerCase();
  if (!normalized) return false;
  if (
    ALWAYS_BLOCKED_AD_DOMAINS.some((domain) => {
      try {
        const parsed = new URL(normalized.startsWith('http') ? normalized : `https://${normalized}`);
        return parsed.hostname === domain || parsed.hostname.endsWith(`.${domain}`);
      } catch {
        return normalized.includes(domain);
      }
    })
  ) {
    return true;
  }
  return BLOCKED_CONTENT_PATH_PATTERN.test(normalized);
}

export function isAllowedAdsterraScriptHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;
  return ALLOWED_ADSTERRA_HOST_PATTERN.test(host);
}

export function validateAdUnitScriptUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  reason?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', reason: 'Script URL is required.' };
  }
  const withScheme = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return { valid: false, normalized: '', reason: 'Script URL is not a valid URL.' };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, normalized: '', reason: 'Only HTTPS script URLs are allowed.' };
  }
  if (isBlockedAdUrl(parsed.href)) {
    return {
      valid: false,
      normalized: '',
      reason: 'Blocked domain or intrusive format (popunder/smartlink/gambling/adult) rejected.',
    };
  }
  if (!isAllowedAdsterraScriptHost(parsed.hostname)) {
    return {
      valid: false,
      normalized: '',
      reason:
        'Hostname is not on the approved Adsterra display/native banner host list. Popunder or unknown redirect hosts are rejected.',
    };
  }
  if (!parsed.pathname.toLowerCase().endsWith('.js')) {
    return {
      valid: false,
      normalized: '',
      reason: 'Adsterra display/native unit script URL must point to a .js file (e.g., invoke.js).',
    };
  }
  return { valid: true, normalized: parsed.href };
}

export function validateAffiliateUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  reason?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', reason: 'URL is required.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, normalized: '', reason: 'Invalid URL.' };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, normalized: '', reason: 'Affiliate link must use HTTPS.' };
  }
  if (isBlockedAdUrl(parsed.href)) {
    return { valid: false, normalized: '', reason: 'Blocked domain or unsafe category URL.' };
  }
  return { valid: true, normalized: parsed.href };
}

export interface ParsedAdsterraSnippet {
  ok: boolean;
  error?: string;
  unit?: Pick<AdUnitConfig, 'format' | 'zoneKey' | 'scriptUrl' | 'containerId' | 'width' | 'height'>;
}

/**
 * Safely parses a genuine Adsterra Banner (`atOptions` + `invoke.js`) or Native Banner
 * (`container-*` + `invoke.js`) HTML snippet using strict regex extraction (never eval/innerHTML).
 * Rejects popunder, direct-link, smartlink, and non-allowlisted scripts.
 */
export function parseAdsterraEmbedSnippet(rawSnippet: string): ParsedAdsterraSnippet {
  const text = rawSnippet.trim();
  if (!text) {
    return { ok: false, error: 'Paste your genuine Adsterra display/native banner code first.' };
  }
  if (isBlockedAdUrl(text) || /popunder|social\s*bar|onclick|smartlink/i.test(text)) {
    return {
      ok: false,
      error:
        'Popunder, Smartlink, onclick-redirect, gambling, or adult ad snippets are strictly rejected for Family Apps brand safety.',
    };
  }

  // Extract script src URL (prefer invoke.js)
  const srcMatches = Array.from(
    text.matchAll(/src\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/gi)
  ).map((m) => m[1]);
  const scriptCandidate = srcMatches.find((u) => /\.js(?:\?|$)/i.test(u)) || srcMatches[0] || '';
  const checkedUrl = validateAdUnitScriptUrl(scriptCandidate);
  if (!checkedUrl.valid) {
    return {
      ok: false,
      error: checkedUrl.reason || 'Could not find a valid allowlisted Adsterra .js script URL.',
    };
  }

  // Check Native Banner container first
  const containerMatch = text.match(/id\s*=\s*["'](container-[a-zA-Z0-9_-]{8,80})["']/i);
  if (containerMatch) {
    const containerId = containerMatch[1];
    const keyMatch = checkedUrl.normalized.match(/\/([a-f0-9]{16,64})\/invoke\.js/i);
    return {
      ok: true,
      unit: {
        format: 'native_banner',
        zoneKey: keyMatch ? keyMatch[1] : containerId.replace(/^container-/, ''),
        scriptUrl: checkedUrl.normalized,
        containerId,
        width: 0,
        height: 0,
      },
    };
  }

  // Check Standard Banner atOptions
  const keyMatch = text.match(/['"]key['"]\s*:\s*['"]([a-zA-Z0-9_-]{12,64})['"]/);
  const widthMatch = text.match(/['"]width['"]\s*:\s*(\d{2,4})/);
  const heightMatch = text.match(/['"]height['"]\s*:\s*(\d{2,4})/);

  if (keyMatch) {
    const width = widthMatch ? Math.min(1200, Math.max(50, Number(widthMatch[1]))) : 300;
    const height = heightMatch ? Math.min(600, Math.max(50, Number(heightMatch[1]))) : 250;
    return {
      ok: true,
      unit: {
        format: 'banner',
        zoneKey: keyMatch[1],
        scriptUrl: checkedUrl.normalized,
        containerId: '',
        width,
        height,
      },
    };
  }

  return {
    ok: false,
    error:
      'Snippet format not recognized. Supported formats: Adsterra Banner (atOptions + invoke.js) or Native Banner (container-* + invoke.js).',
  };
}

/**
 * Builds an isolated HTML document for a sandboxed iframe so an approved Adsterra
 * display/native script cannot access parent DOM, cookies, storage, or page buttons.
 */
export function buildSandboxedAdIframeHtml(unit: AdUnitConfig): string | null {
  const check = validateAdUnitScriptUrl(unit.scriptUrl);
  if (!check.valid) return null;

  const safeSrc = check.normalized.replace(/"/g, '&quot;');
  const safeKey = unit.zoneKey.replace(/[^a-zA-Z0-9_-]/g, '');

  if (unit.format === 'native_banner') {
    const safeContainer = (unit.containerId || `container-${safeKey}`).replace(
      /[^a-zA-Z0-9_-]/g,
      ''
    );
    if (!safeContainer) return null;
    return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;font-family:system-ui,sans-serif;}</style></head><body><script async="async" data-cfasync="false" src="${safeSrc}"></script><div id="${safeContainer}"></div></body></html>`;
  }

  if (!safeKey) return null;
  const width = Math.min(1200, Math.max(50, Math.floor(unit.width || 300)));
  const height = Math.min(600, Math.max(50, Math.floor(unit.height || 250)));

  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden;}</style></head><body><script type="text/javascript">atOptions={'key':'${safeKey}','format':'iframe','height':${height},'width':${width},'params':{}};</script><script type="text/javascript" src="${safeSrc}"></script></body></html>`;
}

export const ADSTERRA_NETWORK_LIMITATIONS: readonly AdNetworkApiLimitation[] = [
  {
    id: 'local_intrusive_block',
    labelEn: 'Popunder, Smartlink & button-redirect blocking',
    labelAr: 'حظر النوافذ المنبثقة وإعادة التوجيه وربط الأزرار بالإعلانات',
    enforcedWhere: 'local_code',
    detailEn:
      'Enforced directly in Family Apps code: only sandboxed display/native banners from allowlisted HTTPS hosts are permitted. Scripts cannot touch parent page buttons or cookies.',
    detailAr:
      'مُفعّل فعلياً داخل كود Family Apps: يُسمح فقط بوحدات البانر والبانر الأصلي داخل إطار معزول (Sandbox) من نطاقات موثوقة، ولا يمكن لأي سكربت اعتراض أزرار الموقع.',
  },
  {
    id: 'consent_gate',
    labelEn: 'Marketing consent gating',
    labelAr: 'ربط عرض الإعلانات بموافقة الزائر التسويقية',
    enforcedWhere: 'local_code',
    detailEn:
      'Enforced locally: when enabled, external ad network scripts load only after the visitor accepts the Marketing cookie category.',
    detailAr:
      'مُفعّل فعلياً محلياً: عند التفعيل لا تُحمَّل سكربتات الشبكة الإعلانية إلا بعد موافقة الزائر على فئة التسويق في إشعار الخصوصية.',
  },
  {
    id: 'gambling_adult_exclusion',
    labelEn: 'Gambling, betting, adult (+18) & dating category exclusions',
    labelAr: 'استبعاد فئات القمار والمراهنات والمحتوى الإباحي (+18) والتعارف',
    enforcedWhere: 'dashboard_or_support_only',
    detailEn:
      'NOT exposed by Adsterra Publisher API v3. You must configure Mainstream-only traffic in your Adsterra Publisher Dashboard and request strict blacklisting via Adsterra 24/7 Support.',
    detailAr:
      'غير متاح عبر واجهة Adsterra API الرسمية. يجب ضبط نوع الترافيك إلى Mainstream-only داخل لوحة ناشر Adsterra ومراسلة الدعم الفني لفرض حظر صارم على هذه الفئات.',
  },
  {
    id: 'website_category',
    labelEn: 'Website category & BOOST CPM setting',
    labelAr: 'تصنيف الموقع وإعداد BOOST CPM',
    enforcedWhere: 'dashboard_or_support_only',
    detailEn:
      'NOT exposed by Adsterra Publisher API v3. Check your website category inside Adsterra Dashboard and avoid enabling unrestricted/high-risk inventory via BOOST CPM for family safety.',
    detailAr:
      'غير متاح عبر واجهة Adsterra API الرسمية. راجع تصنيف الموقع داخل لوحة Adsterra وتجنّب تفعيل المخزون غير المقيّد (BOOST CPM) لأنه قد يسمح بإعلانات منخفضة الجودة.',
  },
];

export const ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_EN = `Subject: Strict Brand-Safety & Category Exclusion Request — familyappss.vercel.app

Hello Adsterra Publisher Support Team,

I own the family-friendly website https://familyappss.vercel.app (Family Apps — educational, productivity, and Islamic companion apps).

Please apply the strictest available Mainstream-only brand-safety filtering to my domain and all active placements (insert Placement IDs below):
- Domain: familyappss.vercel.app
- Placement IDs: [PASTE YOUR REAL PLACEMENT IDs HERE]

Please explicitly EXCLUDE / BLACKLIST:
1. Gambling, online casinos, and sports betting (e.g., 1xBet, Melbet, etc.)
2. Adult (+18), explicit, NSFW, and dating verticals
3. Intrusive redirects, fake virus/download alerts, proxy/VPN software traps, and deceptive buttons
4. Confirm whether BOOST CPM or any unrestricted non-mainstream demand is enabled on my website, and disable it so only safe e-commerce, technology, and mainstream consumer advertisers serve.

Thank you for your confirmation.
Best regards,
Owner — Family Apps (melsir025@gmail.com)`;

export const ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_AR = `الموضوع: طلب تفعيل فلتر أمان صارم وحظر الفئات الحساسة — familyappss.vercel.app

السلام عليكم فريق دعم ناشري Adsterra،
أملك موقع https://familyappss.vercel.app (منظومة تطبيقات العائلة Family Apps — تطبيقات تعليمية وإنتاجية ودينية موجهة للعائلة).

نرجو تطبيق أعلى مستوى فلترة Mainstream-only على النطاق وجميع الوحدات الإعلانية النشطة (ضع معرّفات الوحدات أدناه):
- النطاق: familyappss.vercel.app
- معرّفات الوحدات (Placement IDs): [ضع المعرّفات الحقيقية هنا]

نرجو الحظر الصريح للفئات التالية:
1. القمار والمراهنات الرياضية والكازينوهات (مثل 1xBet و Melbet وغيرها).
2. المحتوى للبالغين (+18) والإباحي وتطبيقات التعارف.
3. إعادة التوجيه المزعجة وتنبيهات الفيروسات/التحميل الوهمية والأزرار المضللة.
4. تأكيد تعطيل خيار BOOST CPM أو أي مخزون غير مقيّد (Non-Mainstream) وقصر الإعلانات على المتاجر والتقنية والمنتجات العائلية الآمنة.

مع خالص الشكر،
مالك موقع Family Apps (melsir025@gmail.com)`;

export function createDefaultAdNetworkConfig(ownerUid = ''): AdNetworkConfigDoc {
  return {
    id: 'live',
    globalEnabled: false,
    provider: 'adsterra',
    requireMarketingConsent: true,
    blockIntrusiveFormatsLocally: true,
    websiteCategoryNote: '',
    boostCpmStatus: 'unknown',
    units: [],
    affiliateLinks: [],
    updatedBy: ownerUid,
    updatedAtMs: Date.now(),
  };
}

function sanitizeId(raw: unknown, fallbackPrefix: string, index: number): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  const cleaned = s.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || `${fallbackPrefix}-${index + 1}`;
}

export function normalizeAdUnit(raw: unknown, index: number): AdUnitConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const scriptUrl = typeof r.scriptUrl === 'string' ? r.scriptUrl.trim().slice(0, 500) : '';
  const checked = validateAdUnitScriptUrl(scriptUrl);
  if (!checked.valid) return null;

  const format: AdUnitFormat = r.format === 'native_banner' ? 'native_banner' : 'banner';
  const position: AdUnitPosition =
    r.position === 'top' || r.position === 'bottom' ? r.position : 'mid';
  const width =
    format === 'native_banner'
      ? 0
      : Math.min(1200, Math.max(50, Math.floor(Number(r.width) || 300)));
  const height =
    format === 'native_banner'
      ? 0
      : Math.min(600, Math.max(50, Math.floor(Number(r.height) || 250)));

  return {
    id: sanitizeId(r.id, 'unit', index),
    label: typeof r.label === 'string' ? r.label.trim().slice(0, 80) : `Ad Unit ${index + 1}`,
    provider: 'adsterra',
    placementId:
      typeof r.placementId === 'string' ? r.placementId.trim().slice(0, 64) : '',
    zoneKey: typeof r.zoneKey === 'string' ? r.zoneKey.trim().slice(0, 80) : '',
    scriptUrl: checked.normalized,
    containerId:
      typeof r.containerId === 'string' ? r.containerId.trim().slice(0, 100) : '',
    width,
    height,
    format,
    position,
    enabled: Boolean(r.enabled),
    notes: typeof r.notes === 'string' ? r.notes.trim().slice(0, 240) : '',
  };
}

export function normalizeAffiliateLink(
  raw: unknown,
  index: number
): AdAffiliateLinkConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const url = typeof r.url === 'string' ? r.url.trim().slice(0, 500) : '';
  const checked = validateAffiliateUrl(url);
  if (!checked.valid) return null;

  const disclosureAr =
    typeof r.disclosureAr === 'string' && r.disclosureAr.trim()
      ? r.disclosureAr.trim().slice(0, 200)
      : 'رابط تسويق بالعمولة مصرّح به';
  const disclosureEn =
    typeof r.disclosureEn === 'string' && r.disclosureEn.trim()
      ? r.disclosureEn.trim().slice(0, 200)
      : 'Disclosed affiliate link';

  const position: AdUnitPosition =
    r.position === 'top' || r.position === 'bottom' ? r.position : 'mid';

  return {
    id: sanitizeId(r.id, 'aff', index),
    labelAr:
      typeof r.labelAr === 'string' ? r.labelAr.trim().slice(0, 100) : '',
    labelEn:
      typeof r.labelEn === 'string' ? r.labelEn.trim().slice(0, 100) : '',
    programName:
      typeof r.programName === 'string' ? r.programName.trim().slice(0, 80) : '',
    url: checked.normalized,
    disclosureAr,
    disclosureEn,
    position,
    enabled: Boolean(r.enabled),
  };
}

export function normalizeAdNetworkConfig(raw: unknown): AdNetworkConfigDoc {
  if (!raw || typeof raw !== 'object') {
    return createDefaultAdNetworkConfig('');
  }
  const r = raw as Record<string, unknown>;
  const boostRaw = r.boostCpmStatus;
  const boostCpmStatus: BoostCpmSelfReportedStatus =
    boostRaw === 'disabled_reported' || boostRaw === 'enabled_reported'
      ? boostRaw
      : 'unknown';

  const rawUnits = Array.isArray(r.units) ? r.units.slice(0, 12) : [];
  const units = rawUnits
    .map((item, idx) => normalizeAdUnit(item, idx))
    .filter((u): u is AdUnitConfig => u !== null);

  const rawAffs = Array.isArray(r.affiliateLinks) ? r.affiliateLinks.slice(0, 6) : [];
  const affiliateLinks = rawAffs
    .map((item, idx) => normalizeAffiliateLink(item, idx))
    .filter((a): a is AdAffiliateLinkConfig => a !== null);

  let updatedAtMs = Date.now();
  if (typeof r.updatedAtMs === 'number' && Number.isFinite(r.updatedAtMs)) {
    updatedAtMs = r.updatedAtMs;
  }

  return {
    id: 'live',
    globalEnabled: Boolean(r.globalEnabled),
    provider: r.provider === 'none' ? 'none' : 'adsterra',
    requireMarketingConsent:
      r.requireMarketingConsent === undefined ? true : Boolean(r.requireMarketingConsent),
    blockIntrusiveFormatsLocally: true,
    websiteCategoryNote:
      typeof r.websiteCategoryNote === 'string'
        ? r.websiteCategoryNote.trim().slice(0, 180)
        : '',
    boostCpmStatus,
    units,
    affiliateLinks,
    updatedBy: typeof r.updatedBy === 'string' ? r.updatedBy.slice(0, 128) : '',
    updatedAtMs,
  };
}
