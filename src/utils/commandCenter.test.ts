import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeContrastRatio,
  createDefaultPreferences,
  DASHBOARD_MOTION_PRESETS,
  generateDynamicGreeting,
  resolveAccentTokens,
  scaleMotionForPerformance,
  shouldDisplayWelcomeOnEntry,
} from '../data/commandCenterData';

test('provides 10 unique dashboard motion presets with bounded defaults', () => {
  assert.equal(DASHBOARD_MOTION_PRESETS.length, 10);
  const ids = new Set(DASHBOARD_MOTION_PRESETS.map((p) => p.id));
  assert.equal(ids.size, 10);

  for (const preset of DASHBOARD_MOTION_PRESETS) {
    assert.ok(preset.defaults.intensity >= 0 && preset.defaults.intensity <= 100);
    assert.ok(preset.defaults.speed >= 0.3 && preset.defaults.speed <= 2.0);
    assert.ok(preset.defaults.transitionDurationMs >= 80 && preset.defaults.transitionDurationMs <= 600);
  }
});

test('dynamic greeting generator respects time-of-day, cadence context, and real counts only', () => {
  const morningDate = new Date(2026, 2, 10, 8, 30);
  const eveningDate = new Date(2026, 2, 10, 21, 15);

  const gMorning = generateDynamicGreeting({
    lang: 'ar',
    displayName: 'Mohammed Elsir',
    now: morningDate,
    isFirstVisitToday: true,
    isReturningSameDay: false,
    sessionFocus: 'product_development',
    appsCount: 6,
    newInquiriesCount: 2,
    pinnedNotesCount: 1,
    recentActivityCount: 4,
  });

  assert.equal(gMorning.dayPart, 'morning');
  assert.ok(gMorning.headline.includes('Mohammed Elsir'));
  assert.ok(gMorning.contextBadge.includes('6'));
  assert.ok(gMorning.contextBadge.includes('2'));

  const gEvening = generateDynamicGreeting({
    lang: 'en',
    displayName: 'Alex',
    now: eveningDate,
    isFirstVisitToday: false,
    isReturningSameDay: true,
    sessionFocus: 'visual_design',
    appsCount: 4,
    newInquiriesCount: 0,
    pinnedNotesCount: 0,
    recentActivityCount: 0,
  });

  assert.equal(gEvening.dayPart, 'evening');
  assert.ok(gEvening.headline.includes('Alex'));
  assert.ok(gEvening.contextBadge.includes('4 apps'));
});

test('welcome cadence gating never re-triggers when dismissed or filtered', () => {
  assert.equal(shouldDisplayWelcomeOnEntry('disabled', false, '2026-03-10', null, false), false);
  assert.equal(shouldDisplayWelcomeOnEntry('every_entry', true, '2026-03-10', null, false), false);
  assert.equal(shouldDisplayWelcomeOnEntry('every_entry', false, '2026-03-10', '2026-03-10', false), true);
  assert.equal(shouldDisplayWelcomeOnEntry('every_entry', false, '2026-03-10', '2026-03-10', true), false);
  assert.equal(shouldDisplayWelcomeOnEntry('once_per_day', false, '2026-03-10', '2026-03-10', false), false);
  assert.equal(shouldDisplayWelcomeOnEntry('once_per_day', false, '2026-03-10', '2026-03-09', true), true);
  assert.equal(shouldDisplayWelcomeOnEntry('first_login', false, '2026-03-10', null, false), true);
  assert.equal(shouldDisplayWelcomeOnEntry('first_login', false, '2026-03-10', null, true), false);
});

test('contrast calculator and accent token resolver preserve accessible AA+ foregrounds', () => {
  assert.ok(computeContrastRatio('#174D38', '#F7F3E9') >= 7);

  const brightCustom = resolveAccentTokens('custom', '#FDE047', false);
  assert.equal(brightCustom.onPrimary, '#0B1612');
  assert.ok(computeContrastRatio(brightCustom.primary, brightCustom.onPrimary) >= 10);

  const darkCustom = resolveAccentTokens('custom', '#1E293B', false);
  assert.equal(darkCustom.onPrimary, '#FFFFFF');
  assert.ok(computeContrastRatio(darkCustom.primary, darkCustom.onPrimary) >= 10);
});

test('performance scaler genuinely throttles canvas, particles, cursor, and motion speed', () => {
  const aurora = DASHBOARD_MOTION_PRESETS[1].defaults;

  const prem = scaleMotionForPerformance(aurora, 'premium', false, false);
  const eff = scaleMotionForPerformance(aurora, 'efficient', false, false);
  const red = scaleMotionForPerformance(aurora, 'reduced', false, false);
  const osRed = scaleMotionForPerformance(aurora, 'premium', true, false);
  const focus = scaleMotionForPerformance(aurora, 'premium', false, true);

  assert.equal(prem.allowCanvas, true);
  assert.equal(prem.allowCursor, true);
  assert.equal(eff.allowCanvas, false);
  assert.equal(eff.allowCursor, false);
  assert.equal(red.effectiveParticleRatio, 0);
  assert.equal(red.transitionMs, 0);
  assert.equal(osRed.allowCanvas, false);
  assert.ok(focus.effectiveSpeed < prem.effectiveSpeed);
});

test('default preferences helper configures identity initials and non-empty widgets layout', () => {
  const prefs = createDefaultPreferences('uid123', 'Mohammed Elsir');
  assert.equal(prefs.identity.avatarInitials, 'ME');
  assert.ok(prefs.layout.widgets.length >= 6);
  assert.ok(prefs.customMotionProfiles.length >= 2);
});
