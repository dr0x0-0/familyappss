export interface BackgroundAssetMeta {
  readonly id: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly altAr: string;
  readonly altEn: string;
}

/**
 * Six standalone widescreen backgrounds dedicated to the Family Apps website sections.
 * Kept strictly separated from APP_BACKGROUNDS under /assets/backgrounds/site/.
 */
export const SITE_BACKGROUNDS = {
  heroEcosystem: {
    id: 'hero-ecosystem',
    src: '/assets/backgrounds/site/hero-ecosystem.webp',
    width: 831,
    height: 332,
    altAr: 'خلفية منظومة Family Apps بشعار F الزمردي وموجات ذهبية وكريمية',
    altEn: 'Family Apps emerald F emblem over soft cream and gold ecosystem waves',
  },
  aboutFamilyHouse: {
    id: 'about-family-house',
    src: '/assets/backgrounds/site/about-family-house.webp',
    width: 832,
    height: 332,
    altAr: 'خلفية هادئة ترمز للأسرة والمعايير بضوء دافئ وألوان زمردية وكريمية',
    altEn: 'Sunlit family home motif framed by gentle emerald waves and foliage',
  },
  globalHorizonSkyline: {
    id: 'global-horizon-skyline',
    src: '/assets/backgrounds/site/global-horizon-skyline.webp',
    width: 831,
    height: 283,
    altAr: 'خلفية أفق عالمي وخريطة منقوطة لمسار نمو وتوسع منظومة Family Apps',
    altEn: 'Global dotted map and modern skyline above soft clouds',
  },
  geometricEmeraldDark: {
    id: 'geometric-emerald-dark',
    src: '/assets/backgrounds/site/geometric-emerald-dark.webp',
    width: 832,
    height: 283,
    altAr: 'خلفية زمردية داكنة بخطوط هندسية سداسية ولمسات ذهبية هادئة',
    altEn: 'Deep emerald hexagonal geometric pattern with brushed gold trim',
  },
  glassCardsShowcase: {
    id: 'glass-cards-showcase',
    src: '/assets/backgrounds/site/glass-cards-showcase.webp',
    width: 831,
    height: 310,
    altAr: 'خلفية ألواح زجاجية شفافة بدرجات الزمرد والكريمي لقسم استعراض التطبيقات',
    altEn: 'Translucent glass tiles in emerald, ivory, and soft gold',
  },
  dawnFWaves: {
    id: 'dawn-f-waves',
    src: '/assets/backgrounds/site/dawn-f-waves.webp',
    width: 832,
    height: 310,
    altAr: 'خلفية فجر هادئ مع شعار F وموجات زمردية لقسم التواصل الرسمي',
    altEn: 'Calm dawn horizon with subtle F emblem and emerald waves',
  },
} as const satisfies Record<string, BackgroundAssetMeta>;

/**
 * Six standalone widescreen backgrounds dedicated exclusively to individual applications.
 * Kept strictly separated from SITE_BACKGROUNDS under /assets/backgrounds/apps/.
 */
export const APP_BACKGROUNDS = {
  familyHubF: {
    id: 'family-hub-f',
    src: '/assets/backgrounds/apps/family-hub-f.webp',
    width: 832,
    height: 321,
    altAr: 'خلفية مخصصة لتطبيق Family App بشعار F ورمزية العائلة',
    altEn: 'Dedicated Family App backdrop with F crest and family silhouette',
  },
  natureGrowthSkyline: {
    id: 'nature-growth-skyline',
    src: '/assets/backgrounds/apps/nature-growth-skyline.webp',
    width: 831,
    height: 321,
    altAr: 'خلفية طبيعة ونمو وأفق مشرق لتطبيق جرعة تحفيز',
    altEn: 'Sunlit tree and skyline backdrop symbolizing positive growth',
  },
  ecosystemIconsStage: {
    id: 'ecosystem-icons-stage',
    src: '/assets/backgrounds/apps/ecosystem-icons-stage.webp',
    width: 832,
    height: 296,
    altAr: 'خلفية منصة أيقونات التطبيقات الزجاجية المضيئة',
    altEn: 'Floating glass application tiles on an emerald and gold stage',
  },
  homeHarmonyScene: {
    id: 'home-harmony-scene',
    src: '/assets/backgrounds/apps/home-harmony-scene.webp',
    width: 831,
    height: 296,
    altAr: 'خلفية انسجام أسري هادئ بظلال خضراء وضوء كريمي ناعم',
    altEn: 'Calm meadow and sunlit home silhouette representing everyday harmony',
  },
  islamicLanternsMosque: {
    id: 'islamic-lanterns-mosque',
    src: '/assets/backgrounds/apps/islamic-lanterns-mosque.webp',
    width: 832,
    height: 306,
    altAr: 'خلفية فوانيس ذهبية وطراز إسلامي مخصصة لتطبيق وِرد',
    altEn: 'Golden lanterns and misty mosque skyline dedicated to WIRD',
  },
  techNodesEmerald: {
    id: 'tech-nodes-emerald',
    src: '/assets/backgrounds/apps/tech-nodes-emerald.webp',
    width: 831,
    height: 306,
    altAr: 'خلفية شبكات وعقد تقنية زمردية مخصصة لتطبيق دارنا AI',
    altEn: 'Deep emerald geometric node grid dedicated to Darna AI',
  },
} as const satisfies Record<string, BackgroundAssetMeta>;

const APP_BACKGROUND_MAP: Record<string, BackgroundAssetMeta> = {
  wird: APP_BACKGROUNDS.islamicLanternsMosque,
  'family-app': APP_BACKGROUNDS.familyHubF,
  'motivation-dose': APP_BACKGROUNDS.natureGrowthSkyline,
  'my-stories': APP_BACKGROUNDS.ecosystemIconsStage,
  flash: APP_BACKGROUNDS.ecosystemIconsStage,
  'modern-calculator': APP_BACKGROUNDS.ecosystemIconsStage,
  tabeeri: APP_BACKGROUNDS.homeHarmonyScene,
  'letter-challenge': APP_BACKGROUNDS.homeHarmonyScene,
  'darna-ai': APP_BACKGROUNDS.techNodesEmerald,
};

export function getAppBackground(slug: string): BackgroundAssetMeta {
  return APP_BACKGROUND_MAP[slug] ?? APP_BACKGROUNDS.ecosystemIconsStage;
}
