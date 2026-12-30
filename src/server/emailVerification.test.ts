import assert from 'node:assert/strict';
import test from 'node:test';
import {
  checkVerificationRateLimit,
  createChallengeToken,
  generateTicketId,
  generateVerificationCode,
  isValidEmailAddress,
  normalizeEmail,
  verifyChallengeCode,
  verifyOwnershipToken,
} from './emailVerification';

test('normalizeEmail & isValidEmailAddress validate emails accurately', () => {
  assert.equal(normalizeEmail('  User@Example.COM '), 'user@example.com');
  assert.equal(isValidEmailAddress('user@example.com'), true);
  assert.equal(isValidEmailAddress('not-an-email'), false);
  assert.equal(isValidEmailAddress('a@b'), false);
});

test('generateVerificationCode creates 6-digit numeric OTP', () => {
  const code = generateVerificationCode();
  assert.match(code, /^\d{6}$/);
});

test('challenge token validates once, rejects replay, wrong code, wrong email, and wrong purpose', () => {
  const email = 'tester@familyapps.example';
  const code = generateVerificationCode();
  const { challengeToken, expiresAt } = createChallengeToken(email, code, 'subscribe', 60);
  assert.ok(expiresAt > Date.now());

  // Wrong code
  const wrongCode = verifyChallengeCode({
    email,
    code: code === '111111' ? '222222' : '111111',
    purpose: 'subscribe',
    challengeToken,
  });
  assert.equal(wrongCode.valid, false);

  // Wrong email
  const wrongEmail = verifyChallengeCode({
    email: 'other@familyapps.example',
    code,
    purpose: 'subscribe',
    challengeToken,
  });
  assert.equal(wrongEmail.valid, false);

  // Wrong purpose
  const wrongPurpose = verifyChallengeCode({
    email,
    code,
    purpose: 'support',
    challengeToken,
  });
  assert.equal(wrongPurpose.valid, false);

  // Valid
  const ok = verifyChallengeCode({
    email,
    code,
    purpose: 'subscribe',
    challengeToken,
  });
  assert.equal(ok.valid, true);
  assert.ok(ok.verificationToken);

  // Ownership token bound to email and purpose
  assert.equal(verifyOwnershipToken(ok.verificationToken!, email, 'subscribe'), true);
  assert.equal(verifyOwnershipToken(ok.verificationToken!, email, 'support'), false);
  assert.equal(verifyOwnershipToken(ok.verificationToken!, 'other@familyapps.example', 'subscribe'), false);

  // Replay rejected
  const replay = verifyChallengeCode({
    email,
    code,
    purpose: 'subscribe',
    challengeToken,
  });
  assert.equal(replay.valid, false);
});

test('expired challenge token is rejected', () => {
  const email = 'expired@familyapps.example';
  const code = '654321';
  const { challengeToken } = createChallengeToken(email, code, 'support', -10);
  const res = verifyChallengeCode({ email, code, purpose: 'support', challengeToken });
  assert.equal(res.valid, false);
});

test('rate limiter enforces max requests per window', () => {
  const key = `test-rl-${Date.now()}`;
  assert.equal(checkVerificationRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkVerificationRateLimit(key, 2, 60_000).allowed, true);
  const blocked = checkVerificationRateLimit(key, 2, 60_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
});

test('generateTicketId produces FA-prefixed code', () => {
  const id = generateTicketId();
  assert.match(id, /^FA-\d{5}[0-9A-F]{2}$/);
});
