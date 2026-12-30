import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLOCKED_AD_DOMAINS,
  FAMILY_SAFE_SPONSOR_CARDS,
  getCardsForSlot,
  isAllowedSponsorUrl,
  isBlockedAdUrl,
} from '../data/familySafeAds';
import { isSafeExternalUrl } from './validation';

test('all family-safe sponsor cards use valid HTTPS retail URLs and no blocked domains', () => {
  assert.ok(FAMILY_SAFE_SPONSOR_CARDS.length >= 2);
  for (const card of FAMILY_SAFE_SPONSOR_CARDS) {
    assert.equal(isAllowedSponsorUrl(card.url), true, `Expected safe URL for ${card.id}: ${card.url}`);
    assert.equal(isBlockedAdUrl(card.url), false, `Blocked domain detected in ${card.id}: ${card.url}`);
    assert.equal(isSafeExternalUrl(card.url), true, `Expected safe external URL for ${card.id}`);
  }
});

test('isBlockedAdUrl and isSafeExternalUrl catch legacy popunder, gambling, betting, and adult networks', () => {
  const unsafeUrls = [
    'https://abscloud.org/1/e882e068dfd696bbd9fc563914537167',
    'https://bauval.org/22/45446cd8a6590f380dc8da17184d3568',
    'https://example-network.com/popunder/redirect',
    'https://1xbet.com/ar',
    'https://offers.example.com/casino/bonus',
    'https://app.example.com/dating/join',
    'https://media.example.com/adult/stream',
  ];
  for (const bad of unsafeUrls) {
    assert.equal(isBlockedAdUrl(bad), true, `Expected blocked: ${bad}`);
    assert.equal(isAllowedSponsorUrl(bad), false, `Expected disallowed sponsor URL: ${bad}`);
    assert.equal(isSafeExternalUrl(bad), false, `Expected unsafe external URL: ${bad}`);
  }
  assert.equal(isAllowedSponsorUrl('http://www.amazon.sa/'), false);
  assert.equal(isAllowedSponsorUrl('javascript:alert(1)'), false);
  assert.ok(BLOCKED_AD_DOMAINS.includes('abscloud.org'));
  assert.ok(BLOCKED_AD_DOMAINS.includes('bauval.org'));
});

test('both top and mid placement slots provide at least one clean single card', () => {
  assert.ok(getCardsForSlot('top').length >= 1);
  assert.ok(getCardsForSlot('mid').length >= 1);
});
