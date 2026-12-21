import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DAY_PALETTE,
  DEFAULT_NIGHT_PALETTE,
  DEFAULT_SURFACE_CONFIG,
  MOTION_PRESETS,
  deriveThemeVariables,
  formatCssVariablesExport,
  generateHarmoniousPalette,
  getAccessibleForeground,
  getContrastRatio,
  normalizeHex,
  parseImportedProfileJson,
} from './studioTheme';

test('normalizeHex expands 3-digit hex codes and uppercases output', () => {
  assert.equal(normalizeHex('#abc'), '#AABBCC');
  assert.equal(normalizeHex('174d38'), '#174D38');
  assert.equal(normalizeHex('invalid', '#10382A'), '#10382A');
});

test('getContrastRatio and getAccessibleForeground ensure readable ink on any surface', () => {
  assert.ok(getContrastRatio('#0B1612', '#F7F3E9') > 12);
  assert.equal(getAccessibleForeground('#FFFFFF'), '#0B1612');
  assert.equal(getAccessibleForeground('#0B1612'), '#F7F3E9');
  assert.equal(getAccessibleForeground('#F4D03F'), '#0B1612');
});

test('deriveThemeVariables produces complete CSS tokens with safe contrast compensation', () => {
  const vars = deriveThemeVariables(
    { ...DEFAULT_DAY_PALETTE, text: '#F7F3E9' }, // deliberate low-contrast text on light bg
    DEFAULT_SURFACE_CONFIG,
    MOTION_PRESETS.high
  );
  assert.equal(vars['--fa-bg'], '#F7F3E9');
  // Contrast guard automatically flips light ink back to dark ink on light canvas
  assert.ok(getContrastRatio(vars['--fa-bg'], vars['--fa-text']) >= 4.5);
  assert.equal(vars['--fa-radius'], '16px');
});

test('generateHarmoniousPalette builds distinct accessible light and dark palettes', () => {
  const light = generateHarmoniousPalette(false, 195);
  const dark = generateHarmoniousPalette(true, 195);
  assert.ok(getContrastRatio(light.bg, light.text) >= 7);
  assert.ok(getContrastRatio(dark.bg, dark.text) >= 7);
  assert.notEqual(light.bg, dark.bg);
});

test('parseImportedProfileJson validates and normalizes imported JSON configs', () => {
  const validPayload = JSON.stringify({
    isDark: true,
    palette: DEFAULT_NIGHT_PALETTE,
    surface: { radiusPx: 20, borderAlpha: 0.22, blurPx: 12 },
    motion: { ...MOTION_PRESETS.kinetic, speed: 1.5 },
  });
  const ok = parseImportedProfileJson(validPayload);
  assert.equal(ok.valid, true);
  assert.equal(ok.palette?.primary, '#34D399');
  assert.equal(ok.motion?.speed, 1.5);

  const bad = parseImportedProfileJson('{"palette":{"bg":"nope"}}');
  assert.equal(bad.valid, false);
});

test('formatCssVariablesExport outputs clean :root CSS block', () => {
  const vars = deriveThemeVariables(
    DEFAULT_NIGHT_PALETTE,
    DEFAULT_SURFACE_CONFIG,
    MOTION_PRESETS.balanced
  );
  const css = formatCssVariablesExport(vars);
  assert.ok(css.startsWith(':root {'));
  assert.ok(css.includes('--fa-primary: #34D399;'));
});
