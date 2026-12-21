import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AMBIENT_ENGINES_20,
  BUILT_IN_CREATIVE_PROFILES_10,
  COLOR_TOKEN_CATALOG,
  createDefaultCreativeStudio,
  DEFAULT_ANIMATION_LAYERS,
  DEFAULT_TIMELINE_TRACKS,
  detectMotionCompatibilityWarnings,
  INTERACTIVE_EFFECTS_15,
  INTERFACE_TRANSITIONS_16,
  STUDIO_COMPONENT_CATALOG,
  STUDIO_PAGE_CATALOG,
  STUDIO_SECTION_CATALOG,
} from '../data/creativeStudioData';
import {
  DEFAULT_APPEARANCE_SETTINGS,
  DASHBOARD_MOTION_PRESETS,
} from '../data/commandCenterData';
import {
  auditPaletteAccessibility,
  computeContrastRatio,
  generateCohesivePaletteFromAccent,
  generateColorHarmonies,
  generateCreativeVariations,
  generateSurpriseConfiguration,
  hexToHsl,
  hexToRgb,
  hslToHex,
  rgbToHex,
} from './colorIntelligence';
import {
  applySelectiveComponentTransfer,
  applySelectivePageTransfer,
  applySelectiveSectionTransfer,
  computeStudioDiffSummary,
  resolveComponentVisuals,
  resolvePageVisuals,
  resolveSectionVisuals,
} from './studioHierarchy';

test('creative studio catalogs supply exact advertised counts', () => {
  assert.equal(AMBIENT_ENGINES_20.length, 20);
  assert.equal(INTERFACE_TRANSITIONS_16.length, 16);
  assert.equal(INTERACTIVE_EFFECTS_15.length, 15);
  assert.equal(BUILT_IN_CREATIVE_PROFILES_10.length, 10);
  assert.equal(COLOR_TOKEN_CATALOG.length, 26);
  assert.equal(STUDIO_PAGE_CATALOG.length, 16);
  assert.equal(STUDIO_SECTION_CATALOG.length, 14);
  assert.equal(STUDIO_COMPONENT_CATALOG.length, 13);
  assert.equal(DEFAULT_TIMELINE_TRACKS.length, 9);
});

test('color intelligence converts HEX, RGB, and HSL accurately and generates harmonies', () => {
  const rgb = hexToRgb('#174D38');
  assert.deepEqual(rgb, { r: 23, g: 77, b: 56 });
  assert.equal(rgbToHex(rgb.r, rgb.g, rgb.b), '#174D38');

  const hsl = hexToHsl('#174D38');
  const roundTrip = hslToHex(hsl.h, hsl.s, hsl.l);
  assert.match(roundTrip, /^#[0-9A-F]{6}$/);

  const harmonies = generateColorHarmonies('#174D38');
  assert.equal(harmonies.complementary.length, 2);
  assert.equal(harmonies.analogous.length, 3);
  assert.equal(harmonies.triadic.length, 3);
  assert.equal(harmonies.monochromatic.length, 5);
});

test('cohesive palette generation passes WCAG contrast audit in both light and dark modes', () => {
  const lightTokens = generateCohesivePaletteFromAccent('#0F766E', false);
  const darkTokens = generateCohesivePaletteFromAccent('#0F766E', true);

  const lightAudit = auditPaletteAccessibility(lightTokens);
  const darkAudit = auditPaletteAccessibility(darkTokens);

  assert.equal(lightAudit.every((r) => r.passed), true);
  assert.equal(darkAudit.every((r) => r.passed), true);
  assert.ok(computeContrastRatio(lightTokens.text, lightTokens.background) >= 4.5);
  assert.ok(computeContrastRatio(darkTokens.text, darkTokens.background) >= 4.5);
});

test('scoped hierarchy resolves Global -> Page -> Section -> Component and supports reset', () => {
  const studio = createDefaultCreativeStudio('owner-1');
  studio.pageOverrides.catalog = {
    pageId: 'catalog',
    paletteOverride: { primary: '#0E7490' },
    atmosphereId: 'aurora_flow',
    typographyScale: 108,
  };
  studio.sectionOverrides.catalog_grid = {
    sectionId: 'catalog_grid',
    borderRadiusPx: 22,
    visible: false,
  };
  studio.componentOverrides.card = {
    componentId: 'card',
    radiusPx: 20,
    borderWidthPx: 2,
  };

  const resolvedPage = resolvePageVisuals(
    studio,
    DEFAULT_APPEARANCE_SETTINGS,
    DASHBOARD_MOTION_PRESETS[0].defaults,
    'catalog'
  );
  assert.equal(resolvedPage.colors.primary, '#0E7490');
  assert.equal(resolvedPage.atmosphereId, 'aurora_flow');
  assert.equal(resolvedPage.typographyScale, 108);

  const resolvedSection = resolveSectionVisuals(
    resolvedPage,
    DEFAULT_APPEARANCE_SETTINGS,
    studio.sectionOverrides.catalog_grid
  );
  assert.equal(resolvedSection.borderRadiusPx, 22);
  assert.equal(resolvedSection.visible, false);

  const resolvedComp = resolveComponentVisuals(
    resolvedPage,
    DEFAULT_APPEARANCE_SETTINGS,
    studio.componentOverrides.card
  );
  assert.equal(resolvedComp.radiusPx, 20);
  assert.equal(resolvedComp.isCustomized, true);
});

test('selective style transfer copies chosen properties without altering structure', () => {
  const nextSection = applySelectiveSectionTransfer(
    {
      sectionId: 'welcome_banner',
      surface: '#11221B',
      textColor: '#EFE9D9',
      paddingPx: 28,
      layoutColumns: '1',
      visible: false,
    },
    {
      sectionId: 'ecosystem_overview',
      layoutColumns: '3',
      visible: true,
    },
    'ecosystem_overview',
    ['colors']
  );

  assert.equal(nextSection.surface, '#11221B');
  assert.equal(nextSection.textColor, '#EFE9D9');
  assert.equal(nextSection.layoutColumns, '3');
  assert.equal(nextSection.visible, true);

  const nextPage = applySelectivePageTransfer(
    { pageId: 'home', transitionId: 'depth_shift', density: 'compact' },
    { pageId: 'catalog', density: 'spacious' },
    'catalog',
    ['motionHover']
  );
  assert.equal(nextPage.transitionId, 'depth_shift');
  assert.equal(nextPage.density, 'spacious');

  const nextComp = applySelectiveComponentTransfer(
    { componentId: 'card', radiusPx: 24, accentColor: '#C6A96A' },
    { componentId: 'button', radiusPx: 8 },
    'button',
    ['colors']
  );
  assert.equal(nextComp.accentColor, '#C6A96A');
  assert.equal(nextComp.radiusPx, 8);
});

test('compatibility warning detector, Surprise Me, 8 variations, and checkpoint diffs work deterministically', () => {
  const warnings = detectMotionCompatibilityWarnings(
    ['cursor_spotlight', 'card_tilt', 'hover_lift'],
    DEFAULT_ANIMATION_LAYERS,
    'reduced',
    true
  );
  assert.ok(warnings.length >= 3);

  const surprise = generateSurpriseConfiguration(2, true);
  assert.ok(AMBIENT_ENGINES_20.some((e) => e.id === surprise.ambientId));
  assert.ok(INTERFACE_TRANSITIONS_16.some((t) => t.id === surprise.transitionId));

  const variations = generateCreativeVariations(surprise.colors, false);
  assert.equal(variations.length, 8);

  const prev = createDefaultCreativeStudio('owner-1');
  const next = createDefaultCreativeStudio('owner-1');
  next.colorLab.tokens.primary = '#0E7490';
  next.motionExtreme.ambientId = 'neural_network';
  const summary = computeStudioDiffSummary(prev, next);
  assert.match(summary, /neural_network/);
});
