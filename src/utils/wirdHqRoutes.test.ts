import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseWirdSubRoute,
  WIRD_FEATURES,
  WIRD_PRIMARY_NAV,
  WIRD_SCREENSHOT_SLOTS,
  WIRD_MAIN_BANNER_SLOT,
  WIRD_STRIP_SLOTS,
} from '../data/wirdHqData';

test('parseWirdSubRoute maps all official /wird paths accurately', () => {
  assert.deepEqual(parseWirdSubRoute('/wird'), { isWird: true, subRoute: 'home' });
  assert.deepEqual(parseWirdSubRoute('/wird/'), { isWird: true, subRoute: 'home' });
  assert.deepEqual(parseWirdSubRoute('/wird/features'), { isWird: true, subRoute: 'features' });
  assert.deepEqual(parseWirdSubRoute('/wird/screenshots'), { isWird: true, subRoute: 'screenshots' });
  assert.deepEqual(parseWirdSubRoute('/wird/rating'), { isWird: true, subRoute: 'rating' });
  assert.deepEqual(parseWirdSubRoute('/wird/reviews'), { isWird: true, subRoute: 'reviews' });
  assert.deepEqual(parseWirdSubRoute('/wird/updates'), { isWird: true, subRoute: 'updates' });
  assert.deepEqual(parseWirdSubRoute('/wird/plus'), { isWird: true, subRoute: 'plus' });
  assert.deepEqual(parseWirdSubRoute('/wird/support'), { isWird: true, subRoute: 'support' });
  assert.deepEqual(parseWirdSubRoute('/wird/download'), { isWird: true, subRoute: 'download' });
  assert.deepEqual(parseWirdSubRoute('/wird/privacy'), { isWird: true, subRoute: 'privacy' });
  assert.deepEqual(parseWirdSubRoute('/wird/unknown-page'), { isWird: true, subRoute: 'not-found' });
});

test('parseWirdSubRoute supports hash and query forms without claiming Ground Floor routes', () => {
  assert.deepEqual(parseWirdSubRoute('/', '#/wird/plus'), { isWird: true, subRoute: 'plus' });
  assert.deepEqual(parseWirdSubRoute('/', '', '?page=wird&sub=support'), {
    isWird: true,
    subRoute: 'support',
  });
  assert.deepEqual(parseWirdSubRoute('/'), { isWird: false, subRoute: 'home' });
  assert.deepEqual(parseWirdSubRoute('/', '#/download/modern-calculator'), {
    isWird: false,
    subRoute: 'home',
  });
});

test('WIRD HQ contains all 14 features, rating navigation link, and only authentic screenshots', () => {
  assert.equal(WIRD_FEATURES.length, 14);
  assert.ok(WIRD_PRIMARY_NAV.some((item) => item.route === 'rating'));
  assert.equal(WIRD_MAIN_BANNER_SLOT.imageUrl, null);

  const verifiedShots = WIRD_SCREENSHOT_SLOTS.filter((s) => s.verified && s.imageUrl !== null);
  assert.equal(verifiedShots.length, 21);
  assert.equal(WIRD_SCREENSHOT_SLOTS.length, 21);
  assert.ok(verifiedShots.every((s) => s.imageUrl?.startsWith('/assets/aistudio/')));
  assert.ok(WIRD_STRIP_SLOTS.every((s) => s.imageUrl?.startsWith('/assets/aistudio/')));
  assert.equal(new Set(verifiedShots.map((s) => s.imageUrl)).size, 21);
});
