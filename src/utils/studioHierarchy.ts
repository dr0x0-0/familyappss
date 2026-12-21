import type {
  CommandAppearanceSettings,
  CommandMotionConfig,
  MotionPresetId,
} from '../types/commandCenter';
import type {
  ComponentCustomizationOverride,
  CreativeStudioDocument,
  DashboardComponentId,
  DashboardPageId,
  DashboardSectionId,
  FullColorTokens,
  InterfaceTransitionId,
  PageCustomizationOverride,
  SectionCustomizationOverride,
  StyleTransferPropertyGroup,
} from '../types/creativeStudio';

export interface ResolvedPageVisuals {
  colors: FullColorTokens;
  atmosphereId: MotionPresetId;
  transitionId: InterfaceTransitionId;
  typographyScale: number;
  shadowIntensity: number;
  borderStrength: number;
  cardStyle: 'elevated' | 'bordered' | 'glass' | 'flat';
  gradientCss: string;
  sidebarTint: string;
  headerTint: string;
  density: 'compact' | 'spacious';
  overriddenKeys: string[];
}

export function resolvePageVisuals(
  studio: CreativeStudioDocument,
  globalAppearance: CommandAppearanceSettings,
  globalMotion: CommandMotionConfig,
  pageId: DashboardPageId
): ResolvedPageVisuals {
  const baseColors = studio.colorLab.tokens;
  const pageOverride = studio.pageOverrides[pageId];
  const overriddenKeys: string[] = [];

  if (pageOverride?.paletteOverride) {
    for (const k of Object.keys(pageOverride.paletteOverride)) {
      overriddenKeys.push(`color.${k}`);
    }
  }
  if (pageOverride?.atmosphereId) overriddenKeys.push('atmosphereId');
  if (pageOverride?.transitionId) overriddenKeys.push('transitionId');
  if (pageOverride?.typographyScale !== undefined) overriddenKeys.push('typographyScale');
  if (pageOverride?.shadowIntensity !== undefined) overriddenKeys.push('shadowIntensity');
  if (pageOverride?.borderStrength !== undefined) overriddenKeys.push('borderStrength');
  if (pageOverride?.cardStyle) overriddenKeys.push('cardStyle');
  if (pageOverride?.density) overriddenKeys.push('density');

  const mergedColors: FullColorTokens = {
    ...baseColors,
    ...(pageOverride?.paletteOverride || {}),
  };

  return {
    colors: mergedColors,
    atmosphereId: pageOverride?.atmosphereId ?? studio.motionExtreme.ambientId ?? globalMotion.presetId,
    transitionId: pageOverride?.transitionId ?? studio.motionExtreme.transitionId,
    typographyScale: pageOverride?.typographyScale ?? globalAppearance.typographyScale,
    shadowIntensity: pageOverride?.shadowIntensity ?? globalAppearance.shadowIntensity,
    borderStrength: pageOverride?.borderStrength ?? globalAppearance.borderStrength,
    cardStyle: pageOverride?.cardStyle ?? 'bordered',
    gradientCss: pageOverride?.gradientCss ?? '',
    sidebarTint: pageOverride?.sidebarTint ?? mergedColors.sidebar,
    headerTint: pageOverride?.headerTint ?? mergedColors.navigation,
    density: pageOverride?.density ?? globalAppearance.density,
    overriddenKeys,
  };
}

export interface ResolvedSectionVisuals {
  background: string;
  surface: string;
  textColor: string;
  accentColor: string;
  gradient: string;
  animationStyle: InterfaceTransitionId;
  shadowIntensity: number;
  borderColor: string;
  borderRadiusPx: number;
  paddingPx: number;
  spacingPx: number;
  typographyScale: number;
  hoverBehavior: 'lift' | 'glow' | 'scale' | 'border' | 'none';
  entranceBehavior: 'fade_rise' | 'spring_pop' | 'slide_crisp' | 'instant';
  visible: boolean;
  overriddenCount: number;
}

export function resolveSectionVisuals(
  pageVisuals: ResolvedPageVisuals,
  globalAppearance: CommandAppearanceSettings,
  sectionOverride?: SectionCustomizationOverride
): ResolvedSectionVisuals {
  const overriddenKeys = sectionOverride
    ? Object.keys(sectionOverride).filter(
        (k) => k !== 'sectionId' && sectionOverride[k as keyof SectionCustomizationOverride] !== undefined
      )
    : [];

  return {
    background: sectionOverride?.background ?? 'transparent',
    surface: sectionOverride?.surface ?? pageVisuals.colors.surface,
    textColor: sectionOverride?.textColor ?? pageVisuals.colors.text,
    accentColor: sectionOverride?.accentColor ?? pageVisuals.colors.accent,
    gradient: sectionOverride?.gradient ?? '',
    animationStyle: sectionOverride?.animationStyle ?? pageVisuals.transitionId,
    shadowIntensity: sectionOverride?.shadowIntensity ?? pageVisuals.shadowIntensity,
    borderColor: sectionOverride?.borderColor ?? pageVisuals.colors.border,
    borderRadiusPx: sectionOverride?.borderRadiusPx ?? globalAppearance.cornerRadiusPx,
    paddingPx: sectionOverride?.paddingPx ?? (pageVisuals.density === 'compact' ? 16 : 20),
    spacingPx: sectionOverride?.spacingPx ?? (pageVisuals.density === 'compact' ? 12 : 16),
    typographyScale: sectionOverride?.typographyScale ?? 100,
    hoverBehavior: sectionOverride?.hoverBehavior ?? 'border',
    entranceBehavior: sectionOverride?.entranceBehavior ?? 'fade_rise',
    visible: sectionOverride?.visible ?? true,
    overriddenCount: overriddenKeys.length,
  };
}

export interface ResolvedComponentVisuals {
  radiusPx: number;
  borderWidthPx: number;
  borderColor: string;
  surfaceBg: string;
  accentColor: string;
  textColor: string;
  shadowIntensity: number;
  hoverEffect: 'lift' | 'glow' | 'scale' | 'border' | 'none';
  paddingScale: number;
  fontWeight: '400' | '500' | '600' | '700';
  isCustomized: boolean;
}

export function resolveComponentVisuals(
  pageVisuals: ResolvedPageVisuals,
  globalAppearance: CommandAppearanceSettings,
  componentOverride?: ComponentCustomizationOverride
): ResolvedComponentVisuals {
  const isCustomized = Boolean(
    componentOverride &&
      Object.keys(componentOverride).some(
        (k) => k !== 'componentId' && componentOverride[k as keyof ComponentCustomizationOverride] !== undefined
      )
  );

  return {
    radiusPx: componentOverride?.radiusPx ?? globalAppearance.cornerRadiusPx,
    borderWidthPx: componentOverride?.borderWidthPx ?? 1,
    borderColor: componentOverride?.borderColor ?? pageVisuals.colors.border,
    surfaceBg: componentOverride?.surfaceBg ?? pageVisuals.colors.surface,
    accentColor: componentOverride?.accentColor ?? pageVisuals.colors.primary,
    textColor: componentOverride?.textColor ?? pageVisuals.colors.text,
    shadowIntensity: componentOverride?.shadowIntensity ?? pageVisuals.shadowIntensity,
    hoverEffect: componentOverride?.hoverEffect ?? 'lift',
    paddingScale: componentOverride?.paddingScale ?? 100,
    fontWeight: componentOverride?.fontWeight ?? '600',
    isCustomized,
  };
}

export function applySelectivePageTransfer(
  source: PageCustomizationOverride | undefined,
  target: PageCustomizationOverride | undefined,
  targetPageId: DashboardPageId,
  groups: StyleTransferPropertyGroup[]
): PageCustomizationOverride {
  const next: PageCustomizationOverride = { ...(target ?? { pageId: targetPageId }), pageId: targetPageId };
  if (!source) return next;

  if (groups.includes('colors')) {
    if (source.paletteOverride) next.paletteOverride = { ...source.paletteOverride };
    if (source.gradientCss !== undefined) next.gradientCss = source.gradientCss;
    if (source.sidebarTint !== undefined) next.sidebarTint = source.sidebarTint;
    if (source.headerTint !== undefined) next.headerTint = source.headerTint;
  }
  if (groups.includes('shadowsBorders')) {
    if (source.shadowIntensity !== undefined) next.shadowIntensity = source.shadowIntensity;
    if (source.borderStrength !== undefined) next.borderStrength = source.borderStrength;
    if (source.glowIntensity !== undefined) next.glowIntensity = source.glowIntensity;
    if (source.cardStyle !== undefined) next.cardStyle = source.cardStyle;
  }
  if (groups.includes('typography')) {
    if (source.typographyScale !== undefined) next.typographyScale = source.typographyScale;
  }
  if (groups.includes('motionHover')) {
    if (source.atmosphereId !== undefined) next.atmosphereId = source.atmosphereId;
    if (source.transitionId !== undefined) next.transitionId = source.transitionId;
    if (source.motionIntensity !== undefined) next.motionIntensity = source.motionIntensity;
  }
  if (groups.includes('spacingRadius')) {
    if (source.density !== undefined) next.density = source.density;
  }
  return next;
}

export function applySelectiveSectionTransfer(
  source: SectionCustomizationOverride | undefined,
  target: SectionCustomizationOverride | undefined,
  targetSectionId: DashboardSectionId,
  groups: StyleTransferPropertyGroup[]
): SectionCustomizationOverride {
  const next: SectionCustomizationOverride = {
    ...(target ?? { sectionId: targetSectionId }),
    sectionId: targetSectionId,
  };
  if (!source) return next;

  if (groups.includes('colors')) {
    if (source.background !== undefined) next.background = source.background;
    if (source.surface !== undefined) next.surface = source.surface;
    if (source.textColor !== undefined) next.textColor = source.textColor;
    if (source.accentColor !== undefined) next.accentColor = source.accentColor;
    if (source.gradient !== undefined) next.gradient = source.gradient;
  }
  if (groups.includes('shadowsBorders')) {
    if (source.shadowIntensity !== undefined) next.shadowIntensity = source.shadowIntensity;
    if (source.borderColor !== undefined) next.borderColor = source.borderColor;
  }
  if (groups.includes('typography')) {
    if (source.typographyScale !== undefined) next.typographyScale = source.typographyScale;
  }
  if (groups.includes('motionHover')) {
    if (source.animationStyle !== undefined) next.animationStyle = source.animationStyle;
    if (source.hoverBehavior !== undefined) next.hoverBehavior = source.hoverBehavior;
    if (source.entranceBehavior !== undefined) next.entranceBehavior = source.entranceBehavior;
  }
  if (groups.includes('spacingRadius')) {
    if (source.borderRadiusPx !== undefined) next.borderRadiusPx = source.borderRadiusPx;
    if (source.paddingPx !== undefined) next.paddingPx = source.paddingPx;
    if (source.spacingPx !== undefined) next.spacingPx = source.spacingPx;
  }
  return next;
}

export function applySelectiveComponentTransfer(
  source: ComponentCustomizationOverride | undefined,
  target: ComponentCustomizationOverride | undefined,
  targetComponentId: DashboardComponentId,
  groups: StyleTransferPropertyGroup[]
): ComponentCustomizationOverride {
  const next: ComponentCustomizationOverride = {
    ...(target ?? { componentId: targetComponentId }),
    componentId: targetComponentId,
  };
  if (!source) return next;

  if (groups.includes('colors')) {
    if (source.surfaceBg !== undefined) next.surfaceBg = source.surfaceBg;
    if (source.accentColor !== undefined) next.accentColor = source.accentColor;
    if (source.textColor !== undefined) next.textColor = source.textColor;
  }
  if (groups.includes('shadowsBorders')) {
    if (source.borderColor !== undefined) next.borderColor = source.borderColor;
    if (source.borderWidthPx !== undefined) next.borderWidthPx = source.borderWidthPx;
    if (source.shadowIntensity !== undefined) next.shadowIntensity = source.shadowIntensity;
  }
  if (groups.includes('typography')) {
    if (source.fontWeight !== undefined) next.fontWeight = source.fontWeight;
  }
  if (groups.includes('motionHover')) {
    if (source.hoverEffect !== undefined) next.hoverEffect = source.hoverEffect;
  }
  if (groups.includes('spacingRadius')) {
    if (source.radiusPx !== undefined) next.radiusPx = source.radiusPx;
    if (source.paddingScale !== undefined) next.paddingScale = source.paddingScale;
  }
  return next;
}

export function computeStudioDiffSummary(
  prev: CreativeStudioDocument | null,
  next: CreativeStudioDocument
): string {
  if (!prev) return 'Initial studio snapshot';
  const diffs: string[] = [];
  if (prev.colorLab.tokens.primary !== next.colorLab.tokens.primary) {
    diffs.push(`Primary ${prev.colorLab.tokens.primary}→${next.colorLab.tokens.primary}`);
  }
  if (prev.colorLab.tokens.background !== next.colorLab.tokens.background) {
    diffs.push(`Canvas ${next.colorLab.tokens.background}`);
  }
  if (prev.motionExtreme.ambientId !== next.motionExtreme.ambientId) {
    diffs.push(`Engine: ${next.motionExtreme.ambientId}`);
  }
  if (prev.motionExtreme.transitionId !== next.motionExtreme.transitionId) {
    diffs.push(`Transition: ${next.motionExtreme.transitionId}`);
  }
  const pageCount = Object.keys(next.pageOverrides).length;
  const secCount = Object.keys(next.sectionOverrides).length;
  const compCount = Object.keys(next.componentOverrides).length;
  if (pageCount > 0 || secCount > 0 || compCount > 0) {
    diffs.push(`${pageCount}P/${secCount}S/${compCount}C overrides`);
  }
  return diffs.length > 0 ? diffs.join(' · ') : 'Visual tokens & studio preferences updated';
}
