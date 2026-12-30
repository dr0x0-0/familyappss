export type HomepageSectionId =
  | 'hero'
  | 'promotions'
  | 'universe'
  | 'catalog'
  | 'compare'
  | 'matchmaker'
  | 'arcade'
  | 'features'
  | 'roadmap'
  | 'ecosystem'
  | 'contact'
  | 'custom_blocks';

export type CustomBlockPlacement = 'top' | 'middle' | 'bottom';
export type CustomBlockTone = 'emerald' | 'gold' | 'neutral';

export interface CustomLiveBlock {
  id: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  badgeEn: string;
  badgeAr: string;
  ctaLabelEn: string;
  ctaLabelAr: string;
  ctaUrl: string;
  imageUrl: string;
  placement: CustomBlockPlacement;
  tone: CustomBlockTone;
  active: boolean;
}

export interface SiteOverridesBrand {
  nameEn: string;
  nameAr: string;
  sloganEn: string;
  sloganAr: string;
  seoTitleEn: string;
  seoTitleAr: string;
  seoDescriptionEn: string;
  seoDescriptionAr: string;
  footerTaglineEn: string;
  footerTaglineAr: string;
  copyrightEn: string;
  copyrightAr: string;
}

export interface SiteOverridesHero {
  kickerEn: string;
  kickerAr: string;
  headlineEn: string;
  headlineAr: string;
  subheadlineEn: string;
  subheadlineAr: string;
  primaryCtaEn: string;
  primaryCtaAr: string;
  secondaryCtaEn: string;
  secondaryCtaAr: string;
  gamesCtaEn: string;
  gamesCtaAr: string;
  welcomeBadgeEn: string;
  welcomeBadgeAr: string;
}

export interface SiteOverridesSectionsMeta {
  catalogKickerEn: string;
  catalogKickerAr: string;
  catalogTitleEn: string;
  catalogTitleAr: string;
  catalogSubtitleEn: string;
  catalogSubtitleAr: string;
  universeKickerEn: string;
  universeKickerAr: string;
  universeTitleEn: string;
  universeTitleAr: string;
  universeSubtitleEn: string;
  universeSubtitleAr: string;
  arcadeKickerEn: string;
  arcadeKickerAr: string;
  arcadeTitleEn: string;
  arcadeTitleAr: string;
  arcadeSubtitleEn: string;
  arcadeSubtitleAr: string;
  roadmapKickerEn: string;
  roadmapKickerAr: string;
  roadmapTitleEn: string;
  roadmapTitleAr: string;
  roadmapSubtitleEn: string;
  roadmapSubtitleAr: string;
  ecosystemKickerEn: string;
  ecosystemKickerAr: string;
  ecosystemTitleEn: string;
  ecosystemTitleAr: string;
  ecosystemIntroEn: string;
  ecosystemIntroAr: string;
  contactKickerEn: string;
  contactKickerAr: string;
  contactTitleEn: string;
  contactTitleAr: string;
  contactSubtitleEn: string;
  contactSubtitleAr: string;
}

export interface SiteOverridesLegal {
  aboutTitleEn: string;
  aboutTitleAr: string;
  aboutBodyEn: string;
  aboutBodyAr: string;
  privacyTitleEn: string;
  privacyTitleAr: string;
  privacyBodyEn: string;
  privacyBodyAr: string;
  termsTitleEn: string;
  termsTitleAr: string;
  termsBodyEn: string;
  termsBodyAr: string;
}

export interface SiteRevisionEntry {
  id: string;
  summary: string;
  timestampMs: number;
  status: 'draft' | 'published';
}

export interface SiteHeroMediaStyle {
  imageUrl?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
  objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  heightPx?: number;
}

export interface SiteSectionStyleOverride {
  backgroundColor?: string;
  textColor?: string;
  borderColor?: string;
  textAlign?: 'start' | 'center' | 'end';
  paddingY?: 'compact' | 'normal' | 'spacious';
  fontScale?: number; // 85 - 125
}

export interface SiteOverridesDoc {
  id: string;
  brand: SiteOverridesBrand;
  hero: SiteOverridesHero;
  sectionsMeta: SiteOverridesSectionsMeta;
  sectionOrder: HomepageSectionId[];
  hiddenSections: HomepageSectionId[];
  customBlocks: CustomLiveBlock[];
  legal: SiteOverridesLegal;
  heroMediaStyle?: SiteHeroMediaStyle;
  sectionStyles?: Partial<Record<HomepageSectionId, SiteSectionStyleOverride>>;
  revisionHistory?: SiteRevisionEntry[];
  updatedBy: string;
  updatedAtMs?: number;
}
