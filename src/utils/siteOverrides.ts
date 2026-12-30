import type { Language } from '../types/ecosystem';
import type {
  CustomBlockPlacement,
  CustomBlockTone,
  CustomLiveBlock,
  HomepageSectionId,
  SiteHeroMediaStyle,
  SiteOverridesDoc,
  SiteRevisionEntry,
  SiteSectionStyleOverride,
} from '../types/siteOverrides';
import type { COPY } from '../data/translations';
import { sanitizePlainText } from './validation';

export const DEFAULT_SECTION_ORDER: HomepageSectionId[] = [
  'hero',
  'catalog',
  'features',
  'ecosystem',
  'contact',
];

export const VALID_SECTION_IDS: ReadonlySet<HomepageSectionId> = new Set([
  ...DEFAULT_SECTION_ORDER,
  'promotions',
  'custom_blocks',
]);

export const SECTION_LABELS: Record<HomepageSectionId, { en: string; ar: string }> = {
  hero: { en: 'Hero Welcome & Identity', ar: 'واجهة البداية والترحيب' },
  promotions: { en: 'Ads, Video Reels & Updates Board', ar: 'لوحة الإعلانات والفيديوهات والتحديثات' },
  universe: { en: 'Family Universe Interactive Map', ar: 'خريطة عالم المنظومة التفاعلية' },
  catalog: { en: 'Applications Suite Showcase', ar: 'دليل ومعرض التطبيقات' },
  compare: { en: 'Side-by-Side Product Comparison', ar: 'مقارنة التطبيقات جنباً إلى جنب' },
  matchmaker: { en: 'Smart Product Matchmaker', ar: 'المرشد الذكي لاختيار التطبيق' },
  arcade: { en: 'Playable Mini-Games Arcade', ar: 'ركن الألعاب المصغرة التفاعلية' },
  features: { en: 'Ecosystem Capabilities Grid', ar: 'شبكة مميزات وقدرات المنظومة' },
  roadmap: { en: 'Growth & Roadmap Timeline', ar: 'المسار الزمني وخطة التطوير' },
  ecosystem: { en: 'Ecosystem Philosophy & Articles', ar: 'فلسفة المنظومة والمقالات' },
  contact: { en: 'Direct Contact Form', ar: 'قسم التواصل المباشر' },
  custom_blocks: { en: 'Custom Published Sections', ar: 'الأقسام والمربعات المخصصة' },
};

export function createDefaultSiteOverrides(): SiteOverridesDoc {
  return {
    id: 'live',
    brand: {
      nameEn: '',
      nameAr: '',
      sloganEn: '',
      sloganAr: '',
      seoTitleEn: '',
      seoTitleAr: '',
      seoDescriptionEn: '',
      seoDescriptionAr: '',
      footerTaglineEn: '',
      footerTaglineAr: '',
      copyrightEn: '',
      copyrightAr: '',
    },
    hero: {
      kickerEn: '',
      kickerAr: '',
      headlineEn: '',
      headlineAr: '',
      subheadlineEn: '',
      subheadlineAr: '',
      primaryCtaEn: '',
      primaryCtaAr: '',
      secondaryCtaEn: '',
      secondaryCtaAr: '',
      gamesCtaEn: '',
      gamesCtaAr: '',
      welcomeBadgeEn: '',
      welcomeBadgeAr: '',
    },
    sectionsMeta: {
      catalogKickerEn: '',
      catalogKickerAr: '',
      catalogTitleEn: '',
      catalogTitleAr: '',
      catalogSubtitleEn: '',
      catalogSubtitleAr: '',
      universeKickerEn: '',
      universeKickerAr: '',
      universeTitleEn: '',
      universeTitleAr: '',
      universeSubtitleEn: '',
      universeSubtitleAr: '',
      arcadeKickerEn: '',
      arcadeKickerAr: '',
      arcadeTitleEn: '',
      arcadeTitleAr: '',
      arcadeSubtitleEn: '',
      arcadeSubtitleAr: '',
      roadmapKickerEn: '',
      roadmapKickerAr: '',
      roadmapTitleEn: '',
      roadmapTitleAr: '',
      roadmapSubtitleEn: '',
      roadmapSubtitleAr: '',
      ecosystemKickerEn: '',
      ecosystemKickerAr: '',
      ecosystemTitleEn: '',
      ecosystemTitleAr: '',
      ecosystemIntroEn: '',
      ecosystemIntroAr: '',
      contactKickerEn: '',
      contactKickerAr: '',
      contactTitleEn: '',
      contactTitleAr: '',
      contactSubtitleEn: '',
      contactSubtitleAr: '',
    },
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
    customBlocks: [],
    legal: {
      aboutTitleEn: '',
      aboutTitleAr: '',
      aboutBodyEn: '',
      aboutBodyAr: '',
      privacyTitleEn: '',
      privacyTitleAr: '',
      privacyBodyEn: '',
      privacyBodyAr: '',
      termsTitleEn: '',
      termsTitleAr: '',
      termsBodyEn: '',
      termsBodyAr: '',
    },
    updatedBy: '',
  };
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return sanitizePlainText(val).slice(0, maxLen);
}

function cleanMultilineText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/\r\n/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLen);
}

function cleanUrl(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function normalizeSectionOrder(rawOrder: unknown): HomepageSectionId[] {
  const seen = new Set<HomepageSectionId>();
  const ordered: HomepageSectionId[] = [];
  if (Array.isArray(rawOrder)) {
    for (const item of rawOrder) {
      if (typeof item === 'string' && VALID_SECTION_IDS.has(item as HomepageSectionId)) {
        const id = item as HomepageSectionId;
        if (!seen.has(id)) {
          seen.add(id);
          ordered.push(id);
        }
      }
    }
  }
  for (const def of DEFAULT_SECTION_ORDER) {
    if (!seen.has(def)) {
      ordered.push(def);
    }
  }
  return ordered.slice(0, 12);
}

export function normalizeHiddenSections(rawHidden: unknown): HomepageSectionId[] {
  if (!Array.isArray(rawHidden)) return [];
  const seen = new Set<HomepageSectionId>();
  const result: HomepageSectionId[] = [];
  for (const item of rawHidden) {
    if (typeof item === 'string' && VALID_SECTION_IDS.has(item as HomepageSectionId)) {
      const id = item as HomepageSectionId;
      if (!seen.has(id)) {
        seen.add(id);
        result.push(id);
      }
    }
  }
  return result.slice(0, 12);
}

const VALID_PLACEMENTS: ReadonlySet<CustomBlockPlacement> = new Set(['top', 'middle', 'bottom']);
const VALID_TONES: ReadonlySet<CustomBlockTone> = new Set(['emerald', 'gold', 'neutral']);

export function normalizeCustomBlocks(rawBlocks: unknown): CustomLiveBlock[] {
  if (!Array.isArray(rawBlocks)) return [];
  return rawBlocks.slice(0, 10).map((raw, idx) => {
    const obj = (raw || {}) as Record<string, unknown>;
    const rawId = cleanText(obj.id, 64).replace(/[^a-zA-Z0-9_-]/g, '');
    const placement = VALID_PLACEMENTS.has(obj.placement as CustomBlockPlacement)
      ? (obj.placement as CustomBlockPlacement)
      : 'middle';
    const tone = VALID_TONES.has(obj.tone as CustomBlockTone)
      ? (obj.tone as CustomBlockTone)
      : 'emerald';
    return {
      id: rawId || `block-${idx + 1}`,
      titleEn: cleanText(obj.titleEn, 140),
      titleAr: cleanText(obj.titleAr, 140),
      bodyEn: cleanText(obj.bodyEn, 1200),
      bodyAr: cleanText(obj.bodyAr, 1200),
      badgeEn: cleanText(obj.badgeEn, 60),
      badgeAr: cleanText(obj.badgeAr, 60),
      ctaLabelEn: cleanText(obj.ctaLabelEn, 60),
      ctaLabelAr: cleanText(obj.ctaLabelAr, 60),
      ctaUrl: cleanUrl(obj.ctaUrl, 500),
      imageUrl: cleanUrl(obj.imageUrl, 500),
      placement,
      tone,
      active: obj.active !== undefined ? Boolean(obj.active) : true,
    };
  });
}

export function sanitizeSiteOverrides(raw: Partial<SiteOverridesDoc> | null | undefined): SiteOverridesDoc {
  const base = createDefaultSiteOverrides();
  const brand = (raw?.brand || {}) as Partial<SiteOverridesDoc['brand']>;
  const hero = (raw?.hero || {}) as Partial<SiteOverridesDoc['hero']>;
  const meta = (raw?.sectionsMeta || {}) as Partial<SiteOverridesDoc['sectionsMeta']>;
  const legal = (raw?.legal || {}) as Partial<SiteOverridesDoc['legal']>;

  return {
    id: 'live',
    brand: {
      nameEn: cleanText(brand.nameEn, 80),
      nameAr: cleanText(brand.nameAr, 80),
      sloganEn: cleanText(brand.sloganEn, 180),
      sloganAr: cleanText(brand.sloganAr, 180),
      seoTitleEn: cleanText(brand.seoTitleEn, 120),
      seoTitleAr: cleanText(brand.seoTitleAr, 120),
      seoDescriptionEn: cleanText(brand.seoDescriptionEn, 300),
      seoDescriptionAr: cleanText(brand.seoDescriptionAr, 300),
      footerTaglineEn: cleanText(brand.footerTaglineEn, 240),
      footerTaglineAr: cleanText(brand.footerTaglineAr, 240),
      copyrightEn: cleanText(brand.copyrightEn, 140),
      copyrightAr: cleanText(brand.copyrightAr, 140),
    },
    hero: {
      kickerEn: cleanText(hero.kickerEn, 100),
      kickerAr: cleanText(hero.kickerAr, 100),
      headlineEn: cleanText(hero.headlineEn, 200),
      headlineAr: cleanText(hero.headlineAr, 200),
      subheadlineEn: cleanText(hero.subheadlineEn, 600),
      subheadlineAr: cleanText(hero.subheadlineAr, 600),
      primaryCtaEn: cleanText(hero.primaryCtaEn, 60),
      primaryCtaAr: cleanText(hero.primaryCtaAr, 60),
      secondaryCtaEn: cleanText(hero.secondaryCtaEn, 60),
      secondaryCtaAr: cleanText(hero.secondaryCtaAr, 60),
      gamesCtaEn: cleanText(hero.gamesCtaEn, 60),
      gamesCtaAr: cleanText(hero.gamesCtaAr, 60),
      welcomeBadgeEn: cleanText(hero.welcomeBadgeEn, 120),
      welcomeBadgeAr: cleanText(hero.welcomeBadgeAr, 120),
    },
    sectionsMeta: {
      catalogKickerEn: cleanText(meta.catalogKickerEn, 80),
      catalogKickerAr: cleanText(meta.catalogKickerAr, 80),
      catalogTitleEn: cleanText(meta.catalogTitleEn, 140),
      catalogTitleAr: cleanText(meta.catalogTitleAr, 140),
      catalogSubtitleEn: cleanText(meta.catalogSubtitleEn, 400),
      catalogSubtitleAr: cleanText(meta.catalogSubtitleAr, 400),
      universeKickerEn: cleanText(meta.universeKickerEn, 80),
      universeKickerAr: cleanText(meta.universeKickerAr, 80),
      universeTitleEn: cleanText(meta.universeTitleEn, 140),
      universeTitleAr: cleanText(meta.universeTitleAr, 140),
      universeSubtitleEn: cleanText(meta.universeSubtitleEn, 400),
      universeSubtitleAr: cleanText(meta.universeSubtitleAr, 400),
      arcadeKickerEn: cleanText(meta.arcadeKickerEn, 80),
      arcadeKickerAr: cleanText(meta.arcadeKickerAr, 80),
      arcadeTitleEn: cleanText(meta.arcadeTitleEn, 140),
      arcadeTitleAr: cleanText(meta.arcadeTitleAr, 140),
      arcadeSubtitleEn: cleanText(meta.arcadeSubtitleEn, 400),
      arcadeSubtitleAr: cleanText(meta.arcadeSubtitleAr, 400),
      roadmapKickerEn: cleanText(meta.roadmapKickerEn, 80),
      roadmapKickerAr: cleanText(meta.roadmapKickerAr, 80),
      roadmapTitleEn: cleanText(meta.roadmapTitleEn, 140),
      roadmapTitleAr: cleanText(meta.roadmapTitleAr, 140),
      roadmapSubtitleEn: cleanText(meta.roadmapSubtitleEn, 400),
      roadmapSubtitleAr: cleanText(meta.roadmapSubtitleAr, 400),
      ecosystemKickerEn: cleanText(meta.ecosystemKickerEn, 80),
      ecosystemKickerAr: cleanText(meta.ecosystemKickerAr, 80),
      ecosystemTitleEn: cleanText(meta.ecosystemTitleEn, 140),
      ecosystemTitleAr: cleanText(meta.ecosystemTitleAr, 140),
      ecosystemIntroEn: cleanText(meta.ecosystemIntroEn, 600),
      ecosystemIntroAr: cleanText(meta.ecosystemIntroAr, 600),
      contactKickerEn: cleanText(meta.contactKickerEn, 80),
      contactKickerAr: cleanText(meta.contactKickerAr, 80),
      contactTitleEn: cleanText(meta.contactTitleEn, 140),
      contactTitleAr: cleanText(meta.contactTitleAr, 140),
      contactSubtitleEn: cleanText(meta.contactSubtitleEn, 400),
      contactSubtitleAr: cleanText(meta.contactSubtitleAr, 400),
    },
    sectionOrder: normalizeSectionOrder(raw?.sectionOrder ?? base.sectionOrder),
    hiddenSections: normalizeHiddenSections(raw?.hiddenSections),
    customBlocks: normalizeCustomBlocks(raw?.customBlocks),
    legal: {
      aboutTitleEn: cleanText(legal.aboutTitleEn, 120),
      aboutTitleAr: cleanText(legal.aboutTitleAr, 120),
      aboutBodyEn: cleanMultilineText(legal.aboutBodyEn, 1500),
      aboutBodyAr: cleanMultilineText(legal.aboutBodyAr, 1500),
      privacyTitleEn: cleanText(legal.privacyTitleEn, 120),
      privacyTitleAr: cleanText(legal.privacyTitleAr, 120),
      privacyBodyEn: cleanMultilineText(legal.privacyBodyEn, 1500),
      privacyBodyAr: cleanMultilineText(legal.privacyBodyAr, 1500),
      termsTitleEn: cleanText(legal.termsTitleEn, 120),
      termsTitleAr: cleanText(legal.termsTitleAr, 120),
      termsBodyEn: cleanMultilineText(legal.termsBodyEn, 1500),
      termsBodyAr: cleanMultilineText(legal.termsBodyAr, 1500),
    },
    updatedBy: typeof raw?.updatedBy === 'string' ? raw.updatedBy.slice(0, 128) : '',
    updatedAtMs: raw?.updatedAtMs,
    ...(raw?.heroMediaStyle ? { heroMediaStyle: sanitizeHeroMediaStyle(raw.heroMediaStyle) } : {}),
    ...(raw?.sectionStyles ? { sectionStyles: sanitizeSectionStyles(raw.sectionStyles) } : {}),
    ...(Array.isArray(raw?.revisionHistory)
      ? { revisionHistory: sanitizeRevisions(raw.revisionHistory) }
      : {}),
  };
}

function sanitizeHexColor(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(trimmed)) return undefined;
  return trimmed.toUpperCase();
}

function sanitizeHeroMediaStyle(raw: SiteHeroMediaStyle): SiteHeroMediaStyle {
  const fit = raw.objectFit === 'contain' || raw.objectFit === 'fill' ? raw.objectFit : 'cover';
  const pos =
    raw.objectPosition === 'top' ||
    raw.objectPosition === 'bottom' ||
    raw.objectPosition === 'left' ||
    raw.objectPosition === 'right'
      ? raw.objectPosition
      : 'center';
  return {
    ...(raw.imageUrl ? { imageUrl: cleanUrl(raw.imageUrl, 500) } : {}),
    objectFit: fit,
    objectPosition: pos,
    ...(typeof raw.heightPx === 'number' && Number.isFinite(raw.heightPx)
      ? { heightPx: Math.max(180, Math.min(900, Math.round(raw.heightPx))) }
      : {}),
  };
}

function sanitizeSectionStyles(
  raw: Partial<Record<HomepageSectionId, SiteSectionStyleOverride>>
): Partial<Record<HomepageSectionId, SiteSectionStyleOverride>> {
  const out: Partial<Record<HomepageSectionId, SiteSectionStyleOverride>> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!VALID_SECTION_IDS.has(key as HomepageSectionId) || !val || typeof val !== 'object') {
      continue;
    }
    const bg = sanitizeHexColor(val.backgroundColor);
    const tc = sanitizeHexColor(val.textColor);
    const bc = sanitizeHexColor(val.borderColor);
    const next: SiteSectionStyleOverride = {};
    if (bg) next.backgroundColor = bg;
    if (tc) next.textColor = tc;
    if (bc) next.borderColor = bc;
    if (val.textAlign === 'start' || val.textAlign === 'center' || val.textAlign === 'end') {
      next.textAlign = val.textAlign;
    }
    if (val.paddingY === 'compact' || val.paddingY === 'normal' || val.paddingY === 'spacious') {
      next.paddingY = val.paddingY;
    }
    if (typeof val.fontScale === 'number' && Number.isFinite(val.fontScale)) {
      next.fontScale = Math.max(85, Math.min(125, Math.round(val.fontScale)));
    }
    if (Object.keys(next).length > 0) {
      out[key as HomepageSectionId] = next;
    }
  }
  return out;
}

function sanitizeRevisions(raw: unknown[]): SiteRevisionEntry[] {
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .slice(0, 15)
    .map((item, idx) => ({
      id: cleanText(item.id, 64) || `rev-${idx + 1}`,
      summary: cleanText(item.summary, 160) || 'Updated site content',
      timestampMs:
        typeof item.timestampMs === 'number' && Number.isFinite(item.timestampMs)
          ? item.timestampMs
          : Date.now(),
      status: item.status === 'published' ? 'published' : 'draft',
    }));
}

export function pickOverride(primary: string | undefined, fallback: string): string {
  const trimmed = primary?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export function pickBilingualOverride(
  lang: Language,
  enVal: string | undefined,
  arVal: string | undefined,
  fallback: string
): string {
  const chosen = lang === 'ar' ? arVal?.trim() || enVal?.trim() : enVal?.trim() || arVal?.trim();
  return chosen && chosen.length > 0 ? chosen : fallback;
}

export function moveSectionInOrder(
  currentOrder: HomepageSectionId[],
  sectionId: HomepageSectionId,
  direction: 'up' | 'down'
): HomepageSectionId[] {
  const normalized = normalizeSectionOrder(currentOrder);
  const idx = normalized.indexOf(sectionId);
  if (idx === -1) return normalized;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= normalized.length) return normalized;
  const copy = [...normalized];
  const temp = copy[idx];
  copy[idx] = copy[swapIdx];
  copy[swapIdx] = temp;
  return copy;
}

export function toggleSectionVisibility(
  hiddenSections: HomepageSectionId[],
  sectionId: HomepageSectionId
): HomepageSectionId[] {
  if (sectionId === 'hero') return hiddenSections;
  const exists = hiddenSections.includes(sectionId);
  return exists
    ? hiddenSections.filter((id) => id !== sectionId)
    : [...hiddenSections, sectionId];
}

type Widen<T> = T extends (...args: infer A) => infer R
  ? (...args: A) => Widen<R>
  : T extends string
  ? string
  : T extends number
  ? number
  : T extends boolean
  ? boolean
  : T extends readonly (infer U)[]
  ? readonly Widen<U>[]
  : T extends object
  ? { readonly [K in keyof T]: Widen<T[K]> }
  : T;

export type TranslationShape = Widen<(typeof COPY)['en']>;

export function applyCopyOverrides(
  baseCopy: TranslationShape,
  lang: Language,
  overrides: SiteOverridesDoc | null | undefined
): TranslationShape {
  if (!overrides) return baseCopy;
  const b = overrides.brand;
  const h = overrides.hero;
  const s = overrides.sectionsMeta;
  const l = overrides.legal;

  const splitLines = (raw: string | undefined, fallback: readonly string[]): readonly string[] => {
    const clean = raw?.trim();
    if (!clean) return fallback;
    return clean
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
  };

  return {
    ...baseCopy,
    brandName: pickBilingualOverride(lang, b.nameEn, b.nameAr, baseCopy.brandName),
    logoPlaceholderNote: pickBilingualOverride(
      lang,
      b.sloganEn,
      b.sloganAr,
      baseCopy.logoPlaceholderNote
    ),
    hero: {
      ...baseCopy.hero,
      kicker: pickBilingualOverride(lang, h.kickerEn, h.kickerAr, baseCopy.hero.kicker),
      headline: pickBilingualOverride(lang, h.headlineEn, h.headlineAr, baseCopy.hero.headline),
      subheadline: pickBilingualOverride(
        lang,
        h.subheadlineEn,
        h.subheadlineAr,
        baseCopy.hero.subheadline
      ),
      primaryCta: pickBilingualOverride(
        lang,
        h.primaryCtaEn,
        h.primaryCtaAr,
        baseCopy.hero.primaryCta
      ),
      secondaryCta: pickBilingualOverride(
        lang,
        h.secondaryCtaEn,
        h.secondaryCtaAr,
        baseCopy.hero.secondaryCta
      ),
      gamesCta: pickBilingualOverride(lang, h.gamesCtaEn, h.gamesCtaAr, baseCopy.hero.gamesCta),
    },
    catalog: {
      ...baseCopy.catalog,
      kicker: pickBilingualOverride(
        lang,
        s.catalogKickerEn,
        s.catalogKickerAr,
        baseCopy.catalog.kicker
      ),
      title: pickBilingualOverride(
        lang,
        s.catalogTitleEn,
        s.catalogTitleAr,
        baseCopy.catalog.title
      ),
      subtitle: pickBilingualOverride(
        lang,
        s.catalogSubtitleEn,
        s.catalogSubtitleAr,
        baseCopy.catalog.subtitle
      ),
    },
    universe: {
      ...baseCopy.universe,
      kicker: pickBilingualOverride(
        lang,
        s.universeKickerEn,
        s.universeKickerAr,
        baseCopy.universe.kicker
      ),
      title: pickBilingualOverride(
        lang,
        s.universeTitleEn,
        s.universeTitleAr,
        baseCopy.universe.title
      ),
      subtitle: pickBilingualOverride(
        lang,
        s.universeSubtitleEn,
        s.universeSubtitleAr,
        baseCopy.universe.subtitle
      ),
    },
    arcade: {
      ...baseCopy.arcade,
      kicker: pickBilingualOverride(
        lang,
        s.arcadeKickerEn,
        s.arcadeKickerAr,
        baseCopy.arcade.kicker
      ),
      title: pickBilingualOverride(
        lang,
        s.arcadeTitleEn,
        s.arcadeTitleAr,
        baseCopy.arcade.title
      ),
      subtitle: pickBilingualOverride(
        lang,
        s.arcadeSubtitleEn,
        s.arcadeSubtitleAr,
        baseCopy.arcade.subtitle
      ),
    },
    ecosystem: {
      ...baseCopy.ecosystem,
      kicker: pickBilingualOverride(
        lang,
        s.ecosystemKickerEn,
        s.ecosystemKickerAr,
        baseCopy.ecosystem.kicker
      ),
      title: pickBilingualOverride(
        lang,
        s.ecosystemTitleEn,
        s.ecosystemTitleAr,
        baseCopy.ecosystem.title
      ),
      intro: pickBilingualOverride(
        lang,
        s.ecosystemIntroEn,
        s.ecosystemIntroAr,
        baseCopy.ecosystem.intro
      ),
    },
    contact: {
      ...baseCopy.contact,
      kicker: pickBilingualOverride(
        lang,
        s.contactKickerEn,
        s.contactKickerAr,
        baseCopy.contact.kicker
      ),
      title: pickBilingualOverride(
        lang,
        s.contactTitleEn,
        s.contactTitleAr,
        baseCopy.contact.title
      ),
      subtitle: pickBilingualOverride(
        lang,
        s.contactSubtitleEn,
        s.contactSubtitleAr,
        baseCopy.contact.subtitle
      ),
    },
    footer: {
      ...baseCopy.footer,
      tagline: pickBilingualOverride(
        lang,
        b.footerTaglineEn,
        b.footerTaglineAr,
        baseCopy.footer.tagline
      ),
      copyright: pickBilingualOverride(
        lang,
        b.copyrightEn,
        b.copyrightAr,
        baseCopy.footer.copyright
      ),
      legalContent: {
        about: {
          title: pickBilingualOverride(
            lang,
            l.aboutTitleEn,
            l.aboutTitleAr,
            baseCopy.footer.legalContent.about.title
          ),
          paragraphs: splitLines(
            lang === 'ar' ? l.aboutBodyAr || l.aboutBodyEn : l.aboutBodyEn || l.aboutBodyAr,
            baseCopy.footer.legalContent.about.paragraphs
          ),
        },
        privacy: {
          title: pickBilingualOverride(
            lang,
            l.privacyTitleEn,
            l.privacyTitleAr,
            baseCopy.footer.legalContent.privacy.title
          ),
          paragraphs: splitLines(
            lang === 'ar' ? l.privacyBodyAr || l.privacyBodyEn : l.privacyBodyEn || l.privacyBodyAr,
            baseCopy.footer.legalContent.privacy.paragraphs
          ),
        },
        terms: {
          title: pickBilingualOverride(
            lang,
            l.termsTitleEn,
            l.termsTitleAr,
            baseCopy.footer.legalContent.terms.title
          ),
          paragraphs: splitLines(
            lang === 'ar' ? l.termsBodyAr || l.termsBodyEn : l.termsBodyEn || l.termsBodyAr,
            baseCopy.footer.legalContent.terms.paragraphs
          ),
        },
      },
    },
  };
}
