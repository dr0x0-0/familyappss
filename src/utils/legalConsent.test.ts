import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_POLICY_VERSION,
  createLegalConsentRecord,
  parseLegalConsent,
} from './legalConsent';

test('createLegalConsentRecord stamps current 2027.1 policy version and ISO date', () => {
  const now = new Date('2027-01-01T12:00:00.000Z');
  const rec = createLegalConsentRecord('accepted', now);
  assert.equal(rec.status, 'accepted');
  assert.equal(rec.policyVersion, CURRENT_POLICY_VERSION);
  assert.equal(rec.policyVersion, '2027.1');
  assert.equal(rec.updatedAt, '2027-01-01T12:00:00.000Z');
});

test('parseLegalConsent validates matching version and rejects stale or malformed data', () => {
  const valid = JSON.stringify(createLegalConsentRecord('declined', new Date('2027-01-05T00:00:00Z')));
  const parsed = parseLegalConsent(valid);
  assert.equal(parsed?.status, 'declined');
  assert.equal(parsed?.policyVersion, '2027.1');

  const stale = JSON.stringify({
    status: 'accepted',
    policyVersion: '2026.1',
    updatedAt: '2026-06-01T00:00:00Z',
  });
  assert.equal(parseLegalConsent(stale), null);
  assert.equal(parseLegalConsent('{"status":"maybe"}'), null);
  assert.equal(parseLegalConsent(null), null);
});
