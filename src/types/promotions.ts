export type PromotionType = 'ad' | 'app_update' | 'changelog' | 'occasion';

export type PromotionMediaKind = 'image' | 'video' | 'live_reel';

export type PromotionReelTheme =
  | 'emerald_crest'
  | 'suite_showcase'
  | 'release_pulse'
  | 'golden_occasion';

export interface PromotionBoardItem {
  id: string;
  type: PromotionType;
  titleEn: string;
  titleAr: string;
  sloganEn: string;
  sloganAr: string;
  summaryEn: string;
  summaryAr: string;
  badgeLabelEn: string;
  badgeLabelAr: string;
  appId: string;
  mediaKind: PromotionMediaKind;
  imageUrl: string;
  videoUrl: string;
  reelTheme: PromotionReelTheme;
  ctaLabelEn: string;
  ctaLabelAr: string;
  ctaUrl: string;
  eventDateLabel: string;
  pinned: boolean;
  active: boolean;
  displayOrder: number;
  ownerId?: string;
  updatedAtMs?: number;
}

export type PromotionDraftInput = Omit<PromotionBoardItem, 'ownerId' | 'updatedAtMs'>;

export interface HeroMediaConfig {
  imageUrl: string;
  videoUrl: string;
  sloganEn: string;
  sloganAr: string;
}

export const VALID_PROMOTION_TYPES: readonly PromotionType[] = [
  'ad',
  'app_update',
  'changelog',
  'occasion',
];

export const VALID_PROMOTION_MEDIA_KINDS: readonly PromotionMediaKind[] = [
  'live_reel',
  'video',
  'image',
];

export const VALID_PROMOTION_REEL_THEMES: readonly PromotionReelTheme[] = [
  'emerald_crest',
  'suite_showcase',
  'release_pulse',
  'golden_occasion',
];

export interface TypographicStylePreset {
  id: PromotionReelTheme;
  labelEn: string;
  labelAr: string;
  descEn: string;
  descAr: string;
  bgHex: string;
  textHex: string;
  accentHex: string;
}

export const TYPOGRAPHIC_POSTER_STYLES: readonly TypographicStylePreset[] = [
  {
    id: 'emerald_crest',
    labelEn: 'Warm Ivory & Emerald',
    labelAr: 'العاج الدافئ والزمرد',
    descEn: 'Daylight ivory paper with crisp emerald display type & gold accent',
    descAr: 'خلفية عاجية مضيئة بخطوط زمردية واضحة وإطار ذهبي',
    bgHex: '#FAF6EE',
    textHex: '#103D2D',
    accentHex: '#B58431',
  },
  {
    id: 'suite_showcase',
    labelEn: 'Botanical Sage Mist',
    labelAr: 'الميرمية الهادئة والأخضر',
    descEn: 'Soft sage background with deep forest lettering',
    descAr: 'خلفية خضراء هادئة بتناغم نباتي وخطوط داكنة واضحة',
    bgHex: '#E8F2EC',
    textHex: '#0E3829',
    accentHex: '#185941',
  },
  {
    id: 'release_pulse',
    labelEn: 'Royal Emerald Gold',
    labelAr: 'الزمرد الملكي والذهب',
    descEn: 'Vibrant forest emerald plaque with luminous ivory & gold text',
    descAr: 'زمرد غابي مشرق مع نصوص عاجية وزخارف ذهبية',
    bgHex: '#154B37',
    textHex: '#FAF5EA',
    accentHex: '#E8C57B',
  },
  {
    id: 'golden_occasion',
    labelEn: 'Warm Linen Bronze',
    labelAr: 'الكتان الدافئ والبرونز',
    descEn: 'Warm parchment linen with ceremonial bronze accents',
    descAr: 'ورق كتان دافئ مع لمسات برونزية احتفالية أنيقة',
    bgHex: '#F4EBDD',
    textHex: '#2F2111',
    accentHex: '#99661E',
  },
] as const;
