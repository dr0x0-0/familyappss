import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_POLICY_VERSION,
  createLegalConsentRecord,
  hasAnalyticsConsent,
  hasMarketingConsent,
  hasPreferencesConsent,
  isValidVisitorId,
  parseLegalConsent,
} from './legalConsent';

test('createLegalConsentRecord stamps 2027.2 version and 4 consent categories', () => {
  const now = new Date('2027-01-01T12:00:00.000Z');
  const all = createLegalConsentRecord('accepted_all', undefined, now);
  assert.equal(all.status, 'accepted_all');
  assert.equal(all.policyVersion, CURRENT_POLICY_VERSION);
  assert.equal(all.policyVersion, '2027.2');
  assert.equal(all.updatedAt, '2027-01-01T12:00:00.000Z');
  assert.equal(all.categories.necessary, true);
  assert.equal(hasAnalyticsConsent(all.categories), true);
  assert.equal(hasMarketingConsent(all.categories), true);
  assert.equal(hasPreferencesConsent(all.categories), true);

  const rejected = createLegalConsentRecord('rejected_optional', undefined, now);
  assert.equal(rejected.categories.necessary, true);
  assert.equal(hasAnalyticsConsent(rejected.categories), false);
  assert.equal(hasMarketingConsent(rejected.categories), false);
  assert.equal(hasPreferencesConsent(rejected.categories), false);

  const custom = createLegalConsentRecord(
    'custom',
    { analytics: true, marketing: false, preferences: true },
    now
  );
  assert.equal(custom.categories.necessary, true);
  assert.equal(hasAnalyticsConsent(custom.categories), true);
  assert.equal(hasMarketingConsent(custom.categories), false);
  assert.equal(hasPreferencesConsent(custom.categories), true);
});

test('parseLegalConsent validates matching version, maps legacy statuses, and rejects stale/malformed data', () => {
  const valid = JSON.stringify(
    createLegalConsentRecord('rejected_optional', undefined, new Date('2027-01-05T00:00:00Z'))
  );
  const parsed = parseLegalConsent(valid);
  assert.equal(parsed?.status, 'rejected_optional');
  assert.equal(parsed?.policyVersion, '2027.2');

  const legacyAccepted = JSON.stringify({
    status: 'accepted',
    policyVersion: CURRENT_POLICY_VERSION,
    updatedAt: '2027-01-05T00:00:00Z',
  });
  assert.equal(parseLegalConsent(legacyAccepted)?.status, 'accepted_all');

  const stale = JSON.stringify({
    status: 'accepted_all',
    policyVersion: '2027.1',
    updatedAt: '2026-06-01T00:00:00Z',
  });
  assert.equal(parseLegalConsent(stale), null);
  assert.equal(parseLegalConsent('{"status":"maybe"}'), null);
  assert.equal(parseLegalConsent(null), null);
});

test('isValidVisitorId accepts pseudonymous v_ IDs and rejects emails or malformed values', () => {
  assert.equal(isValidVisitorId('v_550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isValidVisitorId('user@example.com'), false);
  assert.equal(isValidVisitorId('v_short'), false);
  assert.equal(isValidVisitorId(null), false);
});
