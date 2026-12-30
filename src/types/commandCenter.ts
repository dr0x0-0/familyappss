import type { Language } from './ecosystem';

export type WelcomeCadence =
  | 'every_entry'
  | 'once_per_day'
  | 'first_login'
  | 'disabled';

export type SessionFocusArea =
  | 'product_development'
  | 'website_improvements'
  | 'application_management'
  | 'visual_design'
  | 'content_preparation'
  | 'maintenance';

export type CommandThemeMode = 'light' | 'dark' | 'system';

export type CommandAccentKey = 'emerald' | 'gold' | 'neutral' | 'custom';

export type CommandDensity = 'compact' | 'spacious';

export type CommandNavLayout = 'sidebar' | 'top';

export type PerformanceMode = 'premium' | 'balanced' | 'efficient' | 'reduced';

export type MotionPresetId =
  | 'emerald_atmosphere'
  | 'aurora_flow'
  | 'particle_universe'
  | 'neural_network'
  | 'organic_drift'
  | 'floating_geometry'
  | 'liquid_motion'
  | 'ambient_shimmer'
  | 'light_waves'
  | 'soft_nebula'
  | 'digital_constellation'
  | 'flowing_silk'
  | 'atmospheric_fog'
  | 'abstract_rings'
  | 'spatial_grid'
  | 'chromatic_waves'
  | 'minimal_ambient'
  | 'deep_space'
  | 'forest_light'
  | 'dynamic_mesh'
  | 'geometric_motion'
  | 'liquid_glass'
  | 'cinematic_depth'
  | 'minimal_motion'
  | 'developer_matrix'
  | 'ambient_nature';

export type HoverAnimationStyle = 'lift' | 'glow' | 'scale' | 'border' | 'none';
export type EntranceAnimationStyle = 'fade_rise' | 'spring_pop' | 'slide_crisp' | 'instant';
export type CardMotionStyle = 'responsive' | 'subtle' | 'static';

export interface CommandMotionConfig {
  presetId: MotionPresetId;
  intensity: number; // 0 - 100
  speed: number; // 0.3 - 2.0
  backgroundMovement: number; // 0 - 100
  particleDensity: number; // 0 - 100
  glowIntensity: number; // 0 - 100
  parallaxStrength: number; // 0 - 100
  transitionDurationMs: number; // 80 - 600
  hoverStyle: HoverAnimationStyle;
  entranceAnimation: EntranceAnimationStyle;
  ambientEffects: boolean;
  cursorEffects: boolean;
  animatedBorders: boolean;
  cardMotion: CardMotionStyle;
  depthEffects: boolean;
}

export interface CustomMotionProfile {
  id: string;
  name: string;
  config: CommandMotionConfig;
  isBuiltInStarter?: boolean;
  updatedAtMs: number;
}

export interface CommandIdentityProfile {
  displayName: string;
  roleTitleEn: string;
  roleTitleAr: string;
  statusNoteEn: string;
  statusNoteAr: string;
  avatarInitials: string;
  avatarTone: 'emerald' | 'gold' | 'slate';
  showIdentityCard: boolean;
  cardExpanded: boolean;
}

export interface CommandWelcomeSettings {
  cadence: WelcomeCadence;
  showWelcomePanel: boolean;
  showExitSummary: boolean;
  sessionFocus: SessionFocusArea;
}

export interface CommandAppearanceSettings {
  themeMode: CommandThemeMode;
  accentKey: CommandAccentKey;
  customAccentHex: string;
  backgroundIntensity: number; // 0 - 100
  surfaceTransparency: number; // 65 - 100 (%)
  borderStrength: number; // 8 - 40 (%)
  cardDepth: number; // 0 - 3
  cornerRadiusPx: number; // 8 - 24
  shadowIntensity: number; // 0 - 100
  typographyScale: number; // 90 - 115 (%)
  density: CommandDensity;
  navLayout: CommandNavLayout;
  performanceMode: PerformanceMode;
}

export type HomeWidgetId =
  | 'welcome_banner'
  | 'ecosystem_overview'
  | 'quick_actions'
  | 'recent_activity'
  | 'workspace_status'
  | 'personal_notes'
  | 'continue_work';

export interface HomeWidgetLayoutItem {
  id: HomeWidgetId;
  visible: boolean;
  span: 'full' | 'half';
}

export type CommandTabId =
  | 'home'
  | 'site_editor'
  | 'visual_studio'
  | 'color_lab'
  | 'motion'
  | 'appearance'
  | 'profiles_hub'
  | 'catalog'
  | 'blob'
  | 'cms'
  | 'promotions'
  | 'ads'
  | 'inquiries'
  | 'visitors'
  | 'subscribers'
  | 'support'
  | 'analytics'
  | 'notes'
  | 'activity'
  | 'toolbox'
  | 'settings';

export interface SavedLayoutPreset {
  id: string;
  name: string;
  widgets: HomeWidgetLayoutItem[];
  navLayout: CommandNavLayout;
  density: CommandDensity;
  isBuiltInStarter?: boolean;
}

export interface CommandLayoutSettings {
  widgets: HomeWidgetLayoutItem[];
  pinnedTools: CommandTabId[];
  savedLayouts: SavedLayoutPreset[];
  lastActiveTab: CommandTabId;
  lastEditedLabelEn: string;
  lastEditedLabelAr: string;
}

export interface DeveloperPreferencesDoc {
  id: string;
  ownerId: string;
  identity: CommandIdentityProfile;
  welcome: CommandWelcomeSettings;
  appearance: CommandAppearanceSettings;
  motionStudio: CommandMotionConfig;
  customMotionProfiles: CustomMotionProfile[];
  layout: CommandLayoutSettings;
  updatedAtMs: number;
}

export interface NoteChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export type NotePriority = 'normal' | 'important' | 'urgent';

export interface DeveloperNoteItem {
  id: string;
  ownerId: string;
  title: string;
  body: string;
  pinned: boolean;
  priority: NotePriority;
  focusArea: SessionFocusArea;
  reminderLabel: string;
  checklist: NoteChecklistItem[];
  createdAtMs: number;
  updatedAtMs: number;
}

export type ActivityCategory =
  | 'catalog'
  | 'blob'
  | 'cms'
  | 'inquiries'
  | 'design'
  | 'settings'
  | 'notes'
  | 'workspace';

export interface DeveloperActivityItem {
  id: string;
  ownerId: string;
  category: ActivityCategory;
  action: string;
  targetId: string;
  targetLabel: string;
  details: string;
  createdAtMs: number;
}

export interface SessionActionSummaryItem {
  id: string;
  category: ActivityCategory;
  label: string;
  timestampMs: number;
}

export interface WelcomeGreetingContext {
  lang: Language;
  displayName: string;
  now: Date;
  isFirstVisitToday: boolean;
  isReturningSameDay: boolean;
  sessionFocus: SessionFocusArea;
  appsCount: number;
  newInquiriesCount: number;
  pinnedNotesCount: number;
  recentActivityCount: number;
  seedOffset?: number;
}

export interface GeneratedGreeting {
  headline: string;
  subline: string;
  contextBadge: string;
  dayPart: 'morning' | 'afternoon' | 'evening';
}
