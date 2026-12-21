export type Language = 'en' | 'ar';

export type AppCategory =
  | 'productivity'
  | 'utility'
  | 'creative'
  | 'education'
  | 'entertainment'
  | 'lifestyle';

export type AppStatus = 'published' | 'in_development' | 'planned';

export type PlatformId = 'ios' | 'android' | 'web' | 'macos';
export type AppPlatform = PlatformId;
export type AppPreviewMode = 'notes' | 'solar' | 'grid' | 'orbit' | 'tiles' | 'acoustic';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface AppMediaImage {
  url: string;
  captionEn?: string;
  captionAr?: string;
}

export interface AppMediaVideo {
  url: string;
  titleEn?: string;
  titleAr?: string;
  posterUrl?: string;
}

export interface ApplicationItem {
  id: string;
  slug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  category: AppCategory;
  status: AppStatus;
  platforms: PlatformId[];
  features: {
    en: string[];
    ar: string[];
  };
  previewMode: AppPreviewMode;
  imageUrl?: string;
  imageAlt?: LocalizedText;
  /** Optional rich media gallery & release post copy managed in Developer Dashboard */
  mediaImages?: AppMediaImage[];
  mediaVideos?: AppMediaVideo[];
  postContent?: LocalizedText;
  /** Verified destination URL when genuinely published; strictly null until administrator links it */
  downloadUrl: string | null;
  isSampleEntry: boolean;
  featured?: boolean;
  accentTone: 'emerald' | 'beige' | 'gold';
  /** Optional rich factual boundaries for authentic product storytelling */
  installLabel?: LocalizedText;
  visualPresentationType?: 'illustrative_mockup' | 'concept_preview';
  implementedCapabilities?: {
    en: string[];
    ar: string[];
  };
  plannedCapabilities?: {
    en: string[];
    ar: string[];
  };
  brandSignature?: {
    primaryHex: string;
    surfaceHex: string;
    accentHex: string;
  };
  /** Factual intended audience statement for comparison & universe explorer */
  intendedAudience?: LocalizedText;
  /** Verified release version string when available; null when unversioned/unreleased */
  versionLabel?: string | null;
}

export interface DisciplineNode {
  id: AppCategory;
  index: string;
  title: LocalizedText;
  summary: LocalizedText;
  principle: LocalizedText;
  defaultPosition: { x: number; y: number };
}

export interface SponsorshipConfig {
  enabled: boolean;
  reviewPolicyRequired: boolean;
  slots: SponsorshipSlot[];
}

export interface SponsorshipSlot {
  id: string;
  placement: 'featured_partner' | 'discovery_note';
  label: LocalizedText;
  active: boolean;
}

export interface ContactFormInput {
  name: string;
  email: string;
  topic: 'general' | 'application' | 'partnership';
  message: string;
}

export type DownloadButtonColor =
  | 'emerald'
  | 'gold'
  | 'neon'
  | 'indigo'
  | 'rose'
  | 'obsidian';

export type DownloadButtonAnimation =
  | 'none'
  | 'pulse'
  | 'shimmer'
  | 'bounce'
  | 'ripple'
  | 'glow_breath';

export type DownloadButtonShape =
  | 'solid_classic'
  | 'pill_sleek'
  | 'outline_glow'
  | 'split_badge'
  | 'glass_crystal'
  | 'sharp_architect'
  | 'elevated_3d';

export type DownloadButtonSize = 'compact' | 'standard' | 'hero';
export type DownloadButtonIcon = 'download' | 'shield' | 'rocket' | 'sparkles' | 'package';
export type DownloadTimerStyle = 'ring' | 'digital' | 'bar_minimal' | 'radial_segments';
export type DownloadScreenLayout = 'split' | 'centered' | 'compact';

export interface DownloadButtonSettings {
  color: DownloadButtonColor;
  animation: DownloadButtonAnimation;
  shape: DownloadButtonShape;
  size: DownloadButtonSize;
  iconStyle: DownloadButtonIcon;
  showHash: boolean;
  customTextEn: string;
  customTextAr: string;
  subLabelEn: string;
  subLabelAr: string;
  // Customizable Download Screen & Countdown Gate
  countdownEnabled: boolean;
  countdownSeconds: number;
  timerStyle: DownloadTimerStyle;
  layoutStyle: DownloadScreenLayout;
  showSecurityStages: boolean;
  showAssuranceCards: boolean;
  showSnakeGame: boolean;
  autoStartDownload: boolean;
  screenTitleEn: string;
  screenTitleAr: string;
  screenSubtitleEn: string;
  screenSubtitleAr: string;
  readyMessageEn: string;
  readyMessageAr: string;
}

export const DEFAULT_DOWNLOAD_BUTTON_SETTINGS: DownloadButtonSettings = {
  color: 'emerald',
  animation: 'pulse',
  shape: 'solid_classic',
  size: 'standard',
  iconStyle: 'download',
  showHash: true,
  customTextEn: 'Download Package',
  customTextAr: 'تحميل الحزمة الآمنة',
  subLabelEn: 'Verified Release',
  subLabelAr: 'إصدار موثق وآمن',
  countdownEnabled: true,
  countdownSeconds: 45,
  timerStyle: 'ring',
  layoutStyle: 'split',
  showSecurityStages: true,
  showAssuranceCards: true,
  showSnakeGame: true,
  autoStartDownload: false,
  screenTitleEn: 'Verifying Package Integrity',
  screenTitleAr: 'جارٍ فحص وتجهيز الرابط الآمن',
  screenSubtitleEn:
    'Automated integrity verification runs cleanly before unlocking the direct package link.',
  screenSubtitleAr:
    'يتم فحص التوقيع الرقمي وتجهيز حزمة التطبيق لضمان التحميل الآمن والمباشر.',
  readyMessageEn: 'Security verification passed! Your verified package link is now unlocked.',
  readyMessageAr: 'اكتمل الفحص بنجاح! رابط الحزمة الرسمي جاهز الآن للتنزيل.',
};

const VALID_BTN_COLORS: ReadonlySet<DownloadButtonColor> = new Set([
  'emerald',
  'gold',
  'neon',
  'indigo',
  'rose',
  'obsidian',
]);
const VALID_BTN_ANIMATIONS: ReadonlySet<DownloadButtonAnimation> = new Set([
  'none',
  'pulse',
  'shimmer',
  'bounce',
  'ripple',
  'glow_breath',
]);
const VALID_BTN_SHAPES: ReadonlySet<DownloadButtonShape> = new Set([
  'solid_classic',
  'pill_sleek',
  'outline_glow',
  'split_badge',
  'glass_crystal',
  'sharp_architect',
  'elevated_3d',
]);
const VALID_BTN_SIZES: ReadonlySet<DownloadButtonSize> = new Set(['compact', 'standard', 'hero']);
const VALID_BTN_ICONS: ReadonlySet<DownloadButtonIcon> = new Set([
  'download',
  'shield',
  'rocket',
  'sparkles',
  'package',
]);
const VALID_TIMER_STYLES: ReadonlySet<DownloadTimerStyle> = new Set([
  'ring',
  'digital',
  'bar_minimal',
  'radial_segments',
]);
const VALID_LAYOUT_STYLES: ReadonlySet<DownloadScreenLayout> = new Set([
  'split',
  'centered',
  'compact',
]);

export function normalizeDownloadButtonSettings(
  raw?: Partial<DownloadButtonSettings> | null
): DownloadButtonSettings {
  const merged = { ...DEFAULT_DOWNLOAD_BUTTON_SETTINGS, ...(raw || {}) };
  const clampedSeconds = Number.isFinite(Number(merged.countdownSeconds))
    ? Math.max(0, Math.min(120, Math.round(Number(merged.countdownSeconds))))
    : 45;
  return {
    color: VALID_BTN_COLORS.has(merged.color) ? merged.color : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.color,
    animation: VALID_BTN_ANIMATIONS.has(merged.animation)
      ? merged.animation
      : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.animation,
    shape: VALID_BTN_SHAPES.has(merged.shape) ? merged.shape : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.shape,
    size: VALID_BTN_SIZES.has(merged.size) ? merged.size : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.size,
    iconStyle: VALID_BTN_ICONS.has(merged.iconStyle)
      ? merged.iconStyle
      : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.iconStyle,
    showHash: Boolean(merged.showHash),
    customTextEn: String(merged.customTextEn ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.customTextEn).slice(0, 80),
    customTextAr: String(merged.customTextAr ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.customTextAr).slice(0, 80),
    subLabelEn: String(merged.subLabelEn ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.subLabelEn).slice(0, 80),
    subLabelAr: String(merged.subLabelAr ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.subLabelAr).slice(0, 80),
    countdownEnabled: merged.countdownEnabled !== false,
    countdownSeconds: clampedSeconds,
    timerStyle: VALID_TIMER_STYLES.has(merged.timerStyle)
      ? merged.timerStyle
      : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.timerStyle,
    layoutStyle: VALID_LAYOUT_STYLES.has(merged.layoutStyle)
      ? merged.layoutStyle
      : DEFAULT_DOWNLOAD_BUTTON_SETTINGS.layoutStyle,
    showSecurityStages: merged.showSecurityStages !== false,
    showAssuranceCards: merged.showAssuranceCards !== false,
    showSnakeGame: merged.showSnakeGame !== false,
    autoStartDownload: Boolean(merged.autoStartDownload),
    screenTitleEn: String(merged.screenTitleEn ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.screenTitleEn).slice(0, 140),
    screenTitleAr: String(merged.screenTitleAr ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.screenTitleAr).slice(0, 140),
    screenSubtitleEn: String(merged.screenSubtitleEn ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.screenSubtitleEn).slice(0, 300),
    screenSubtitleAr: String(merged.screenSubtitleAr ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.screenSubtitleAr).slice(0, 300),
    readyMessageEn: String(merged.readyMessageEn ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.readyMessageEn).slice(0, 240),
    readyMessageAr: String(merged.readyMessageAr ?? DEFAULT_DOWNLOAD_BUTTON_SETTINGS.readyMessageAr).slice(0, 240),
  };
}
