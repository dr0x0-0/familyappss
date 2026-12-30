export type FamilySafeAdCategory = 'shopping' | 'watches' | 'books' | 'electronics';

export type AdPlacementSlot = 'top' | 'mid';

export interface FamilySafeSponsorCard {
  id: string;
  slot: AdPlacementSlot;
  category: FamilySafeAdCategory;
  storeNameAr: string;
  storeNameEn: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
  /** Strictly official HTTPS mainstream retail destination — zero popunders or redirects */
  url: string;
  accentTone: 'emerald' | 'gold' | 'slate';
}

/**
 * Unregulated popunder/redirect/unfiltered ad network domains explicitly blocked
 * from executing on Family Apps to prevent gambling, betting, +18, dating, or click-hijack ads.
 */
export const BLOCKED_AD_DOMAINS: readonly string[] = [
  'abscloud.org',
  'bauval.org',
  'adsterra.com',
  'monetag.com',
  'effectivegatecpm.com',
  'highperformanceformat.com',
  'profitableratecpm.com',
  'profitabledisplaynetwork.com',
  'topcreativeformat.com',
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

const BLOCKED_AD_URL_PATTERN =
  /(?:^|[./?&=-])(casino|betting|gambling|1xbet|melbet|mostbet|parimatch|porn|xxx|nsfw|sex|adult|dating|hookup|popunder|smartlink|viagra)(?:$|[./?&=-])/i;

export function isBlockedAdUrl(url: string): boolean {
  const normalized = url.trim().toLowerCase();
  if (!normalized) return false;
  if (BLOCKED_AD_DOMAINS.some((domain) => normalized.includes(domain))) {
    return true;
  }
  return BLOCKED_AD_URL_PATTERN.test(normalized);
}

export function isAllowedSponsorUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://')) return false;
  if (isBlockedAdUrl(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

/**
 * Curated, ethical, family-safe storefront recommendations.
 * Zero gambling, zero betting, zero adult (+18), zero dating apps, zero popups, zero tracking scripts.
 * Only direct, intentional clicks on the explicit store button open the destination in a new tab.
 */
export const FAMILY_SAFE_SPONSOR_CARDS: readonly FamilySafeSponsorCard[] = [
  {
    id: 'safe-amazon-home',
    slot: 'top',
    category: 'shopping',
    storeNameAr: 'أمازون',
    storeNameEn: 'Amazon',
    titleAr: 'مستلزمات الأسرة والتقنية من أمازون',
    titleEn: 'Family essentials & tech on Amazon',
    descriptionAr:
      'تصفّح المنتجات اليومية، الأجهزة المنزلية، وإكسسوارات الهواتف من متجر موثوق وخالٍ من النوافذ المزعجة.',
    descriptionEn:
      'Browse everyday essentials, home gear, and mobile accessories directly from a trusted mainstream store.',
    ctaLabelAr: 'زيارة أمازون',
    ctaLabelEn: 'Visit Amazon',
    url: 'https://www.amazon.sa/',
    accentTone: 'gold',
  },
  {
    id: 'safe-noon-daily',
    slot: 'mid',
    category: 'electronics',
    storeNameAr: 'نون',
    storeNameEn: 'noon',
    titleAr: 'التسوّق اليومي والإلكترونيات من نون',
    titleEn: 'Everyday shopping & electronics on noon',
    descriptionAr:
      'اكتشف منتجات المنزل والإلكترونيات والأجهزة العملية عبر منصة تسوق موثوقة ومناسبة لجميع أفراد العائلة.',
    descriptionEn:
      'Explore practical home items, electronics, and family goods through a reliable regional storefront.',
    ctaLabelAr: 'زيارة نون',
    ctaLabelEn: 'Visit noon',
    url: 'https://www.noon.com/',
    accentTone: 'emerald',
  },
  {
    id: 'safe-watches-corner',
    slot: 'top',
    category: 'watches',
    storeNameAr: 'ركن الساعات',
    storeNameEn: 'Watches',
    titleAr: 'ساعات كلاسيكية وذكية تناسب ذوقك اليومي',
    titleEn: 'Classic & smart watches for everyday style',
    descriptionAr:
      'تصفّح تشكيلة الساعات الكلاسيكية والساعات الذكية الموثوقة مباشرة عبر قسم الساعات في أمازون.',
    descriptionEn:
      'Browse classic timepieces and reliable smartwatches directly in the Amazon Watches section.',
    ctaLabelAr: 'تصفّح الساعات',
    ctaLabelEn: 'Browse Watches',
    url: 'https://www.amazon.sa/s?k=watches',
    accentTone: 'slate',
  },
  {
    id: 'safe-books-learning',
    slot: 'mid',
    category: 'books',
    storeNameAr: 'المكتبة والكتب',
    storeNameEn: 'Books',
    titleAr: 'كتب ومستلزمات قراءة وتعلّم للعائلة',
    titleEn: 'Books & learning essentials for the family',
    descriptionAr:
      'تصفّح الكتب، الدفاتر، وأدوات التنظيم والدراسة عبر قسم الكتب الموثوق دون أي إعلانات مضللة.',
    descriptionEn:
      'Explore books, notebooks, and study supplies directly through a clean, family-safe bookstore section.',
    ctaLabelAr: 'تصفّح الكتب',
    ctaLabelEn: 'Browse Books',
    url: 'https://www.amazon.sa/s?k=books',
    accentTone: 'gold',
  },
];

export function getCardsForSlot(slot: AdPlacementSlot): FamilySafeSponsorCard[] {
  return FAMILY_SAFE_SPONSOR_CARDS.filter(
    (card) => card.slot === slot && isAllowedSponsorUrl(card.url)
  );
}
