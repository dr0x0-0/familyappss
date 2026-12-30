import type {
  CommandDensity,
  CommandNavLayout,
  CommandTabId,
  CommandThemeMode,
  MotionPresetId,
  PerformanceMode,
} from './commandCenter';

// ---------------------------------------------------------------------------
// 1. Full 26-Token Color Lab Architecture
// ---------------------------------------------------------------------------
export interface FullColorTokens {
  primary: string;
  secondary: string;
  tertiary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  card: string;
  sidebar: string;
  navigation: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  shadow: string;
  glow: string;
  focus: string;
  selection: string;
  hover: string;
  active: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  gradientStart: string;
  gradientEnd: string;
}

export type ColorTokenKey = keyof FullColorTokens;

export interface SavedColorPalette {
  id: string;
  name: string;
  isDark: boolean;
  tokens: FullColorTokens;
  isBuiltIn?: boolean;
  createdAtMs: number;
}

export interface CustomColorSlot {
  id: string;
  name: string;
  hex: string;
  target: 'background' | 'text' | 'border' | 'button' | 'accent';
}

export interface ColorLabState {
  tokens: FullColorTokens;
  recentColors: string[];
  favoriteColors: string[];
  customSwatches: string[];
  savedPalettes: SavedColorPalette[];
  customColors?: CustomColorSlot[];
}

// ---------------------------------------------------------------------------
// 2. Motion Studio Extreme: 20 Ambient + 16 Transitions + 15 Interactive + Composer + Timeline
// ---------------------------------------------------------------------------
export type InterfaceTransitionId =
  | 'cinematic_fade'
  | 'smooth_slide'
  | 'scale_reveal'
  | 'perspective_reveal'
  | 'blur_transition'
  | 'layered_entrance'
  | 'staggered_reveal'
  | 'elastic_motion'
  | 'soft_expansion'
  | 'focus_transition'
  | 'depth_shift'
  | 'morph_transition'
  | 'directional_wipe'
  | 'light_sweep'
  | 'subtle_rotation'
  | 'mask_reveal';

export type InteractiveEffectId =
  | 'cursor_spotlight'
  | 'magnetic_hover'
  | 'card_tilt'
  | 'interactive_glow'
  | 'animated_border'
  | 'ripple'
  | 'hover_lift'
  | 'depth_parallax'
  | 'liquid_cursor_trail'
  | 'focus_halo'
  | 'perspective_surface'
  | 'dynamic_gradient'
  | 'soft_reflection'
  | 'highlight_sweep'
  | 'interactive_particles';

export type AnimationLayerKind =
  | 'ambient_environment'
  | 'particle_overlay'
  | 'cursor_effect'
  | 'card_interaction'
  | 'section_entrance'
  | 'page_transition';

export type LayerTrigger = 'always' | 'hover' | 'click' | 'entrance' | 'focus';
export type LayerBlendMode = 'normal' | 'screen' | 'overlay' | 'soft-light';

export interface AnimationLayer {
  id: string;
  name: string;
  kind: AnimationLayerKind;
  effectKey: string;
  enabled: boolean;
  intensity: number; // 0 - 100
  speed: number; // 0.3 - 2.0
  durationMs: number; // 80 - 2000
  delayMs: number; // 0 - 800
  direction: 'normal' | 'reverse' | 'alternate';
  opacity: number; // 10 - 100
  density: number; // 0 - 100
  color: string;
  trigger: LayerTrigger;
  loop: boolean;
  blendMode: LayerBlendMode;
}

export type TimelineTrackId =
  | 'entrance'
  | 'hover'
  | 'focus'
  | 'exit'
  | 'scroll'
  | 'click'
  | 'loading'
  | 'background'
  | 'page_transition';

export interface MotionTimelineTrackConfig {
  track: TimelineTrackId;
  enabled: boolean;
  durationMs: number;
  delayMs: number;
  easing: string;
  staggerMs: number;
  direction: 'up' | 'down' | 'left' | 'right' | 'center';
  trigger: LayerTrigger;
  startOpacity: number;
  endOpacity: number;
  startScale: number;
  endScale: number;
  loop: boolean;
}

export interface SavedAnimationComposition {
  id: string;
  name: string;
  ambientId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  interactiveEffects: InteractiveEffectId[];
  layers: AnimationLayer[];
  createdAtMs: number;
}

export interface MotionExtremeState {
  ambientId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  interactiveEffects: InteractiveEffectId[];
  layers: AnimationLayer[];
  timelineTracks: MotionTimelineTrackConfig[];
  timelineEditorMode: 'simple' | 'advanced';
  savedCompositions: SavedAnimationComposition[];
}

// ---------------------------------------------------------------------------
// 3. Scoped Customization Hierarchy: Page -> Section -> Component
// ---------------------------------------------------------------------------
export type DashboardPageId = CommandTabId;

export interface PageCustomizationOverride {
  pageId: DashboardPageId;
  paletteOverride?: Partial<FullColorTokens>;
  gradientCss?: string;
  atmosphereId?: MotionPresetId;
  transitionId?: InterfaceTransitionId;
  sidebarTint?: string;
  headerTint?: string;
  typographyScale?: number;
  cardStyle?: 'elevated' | 'bordered' | 'glass' | 'flat';
  shadowIntensity?: number;
  borderStrength?: number;
  glowIntensity?: number;
  density?: CommandDensity;
  motionIntensity?: number;
}

export type DashboardSectionId =
  | 'welcome_banner'
  | 'continue_work'
  | 'quick_actions'
  | 'ecosystem_overview'
  | 'personal_notes'
  | 'recent_activity'
  | 'workspace_status'
  | 'catalog_header'
  | 'catalog_grid'
  | 'analytics_kpis'
  | 'analytics_charts'
  | 'cms_articles'
  | 'inquiries_list'
  | 'settings_publisher';

export interface SectionCustomizationOverride {
  sectionId: DashboardSectionId;
  background?: string;
  surface?: string;
  textColor?: string;
  accentColor?: string;
  gradient?: string;
  animationStyle?: InterfaceTransitionId;
  shadowIntensity?: number;
  borderColor?: string;
  borderRadiusPx?: number;
  paddingPx?: number;
  spacingPx?: number;
  typographyScale?: number;
  layoutColumns?: 'auto' | '1' | '2' | '3';
  hoverBehavior?: 'lift' | 'glow' | 'scale' | 'border' | 'none';
  entranceBehavior?: 'fade_rise' | 'spring_pop' | 'slide_crisp' | 'instant';
  visible?: boolean;
}

export type DashboardComponentId =
  | 'button'
  | 'card'
  | 'input'
  | 'dropdown'
  | 'table'
  | 'badge'
  | 'nav_item'
  | 'stat_panel'
  | 'modal'
  | 'tooltip'
  | 'progress'
  | 'product_tile'
  | 'media_container';

export interface ComponentCustomizationOverride {
  componentId: DashboardComponentId;
  radiusPx?: number;
  borderWidthPx?: number;
  borderColor?: string;
  surfaceBg?: string;
  accentColor?: string;
  textColor?: string;
  shadowIntensity?: number;
  hoverEffect?: 'lift' | 'glow' | 'scale' | 'border' | 'none';
  paddingScale?: number; // 80 - 130 (%)
  fontWeight?: '400' | '500' | '600' | '700';
}

export type StyleTransferPropertyGroup =
  | 'colors'
  | 'shadowsBorders'
  | 'typography'
  | 'motionHover'
  | 'spacingRadius';

// ---------------------------------------------------------------------------
// 4. Workspace Profiles, Favorites, Experiments & Authentic Visual History
// ---------------------------------------------------------------------------
export interface CreativeWorkspaceProfile {
  id: string;
  name: string;
  description: string;
  themeMode: CommandThemeMode;
  navLayout: CommandNavLayout;
  density: CommandDensity;
  performanceMode: PerformanceMode;
  cornerRadiusPx: number;
  surfaceTransparency: number;
  shadowIntensity: number;
  typographyScale: number;
  colors: FullColorTokens;
  motionExtreme: Pick<MotionExtremeState, 'ambientId' | 'transitionId' | 'interactiveEffects'>;
  pageOverrides: Partial<Record<DashboardPageId, PageCustomizationOverride>>;
  sectionOverrides: Partial<Record<DashboardSectionId, SectionCustomizationOverride>>;
  componentOverrides: Partial<Record<DashboardComponentId, ComponentCustomizationOverride>>;
  isBuiltIn?: boolean;
  updatedAtMs: number;
}

export type FavoriteKind =
  | 'palette'
  | 'animation'
  | 'component'
  | 'section'
  | 'layout'
  | 'profile'
  | 'composition';

export interface DeveloperFavoriteItem {
  id: string;
  kind: FavoriteKind;
  collectionName: string;
  label: string;
  payloadJson: string;
  createdAtMs: number;
}

export interface DesignExperimentItem {
  id: string;
  name: string;
  notes: string;
  colors: FullColorTokens;
  ambientId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  interactiveEffects: InteractiveEffectId[];
  cornerRadiusPx: number;
  shadowIntensity: number;
  createdAtMs: number;
}

export interface VisualHistoryCheckpoint {
  id: string;
  name: string;
  summary: string;
  colors: FullColorTokens;
  ambientId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  cornerRadiusPx: number;
  pageOverrideCount: number;
  sectionOverrideCount: number;
  componentOverrideCount: number;
  createdAtMs: number;
}

// ---------------------------------------------------------------------------
// 5. Personalization & Welcome Styles
// ---------------------------------------------------------------------------
export type WelcomeStyleTone =
  | 'elegant'
  | 'cinematic'
  | 'technical'
  | 'minimal'
  | 'playful'
  | 'motivational';

export type WorkspaceIconId = 'geometric' | 'compass' | 'terminal' | 'layers' | 'shield' | 'gem';

export interface ExtendedPersonalizationState {
  welcomeStyle: WelcomeStyleTone;
  welcomeEntrance: InterfaceTransitionId;
  welcomeDurationSec: number; // 0 = manual dismiss, 3 - 15 auto-progress hint
  customGreetingMessages: string[];
  randomizeCustomGreetings: boolean;
  workspaceName: string;
  workspaceIcon: WorkspaceIconId;
  personalSignature: string;
  personalAccentHex: string;
  zenModeEnabled: boolean;
  pauseWhenTabInactive: boolean;
  disableCursorInteractions: boolean;
}

// ---------------------------------------------------------------------------
// 6. Master Persisted Creative Studio Document
// ---------------------------------------------------------------------------
export interface CreativeStudioDocument {
  id: string;
  ownerId: string;
  colorLab: ColorLabState;
  motionExtreme: MotionExtremeState;
  pageOverrides: Partial<Record<DashboardPageId, PageCustomizationOverride>>;
  sectionOverrides: Partial<Record<DashboardSectionId, SectionCustomizationOverride>>;
  componentOverrides: Partial<Record<DashboardComponentId, ComponentCustomizationOverride>>;
  profiles: CreativeWorkspaceProfile[];
  favorites: DeveloperFavoriteItem[];
  experiments: DesignExperimentItem[];
  historyCheckpoints: VisualHistoryCheckpoint[];
  personalization: ExtendedPersonalizationState;
  updatedAtMs: number;
}
