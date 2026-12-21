import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyOwnerFirebaseIdToken } from './firebaseAuthVerify';
import {
  buildDraftFromBlobItem,
  isAllowedVercelBlobUrl,
  sanitizeBlobPath,
  sanitizeBlobPrefix,
  toBlobWarehouseItem,
} from './blobHelpers';

function encodeBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
});
const publicPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();

function signMockFirebaseJwt(
  payloadOverrides: Record<string, unknown>,
  headerOverrides?: Record<string, unknown>
): string {
  const now = 1_800_000_000;
  const header = {
    alg: 'RS256',
    kid: 'test-kid-1',
    typ: 'JWT',
    ...headerOverrides,
  };
  const payload = {
    aud: 'gen-lang-client-0718629174',
    iss: 'https://securetoken.google.com/gen-lang-client-0718629174',
    sub: 'owner-uid-123',
    iat: now - 60,
    auth_time: now - 60,
    exp: now + 3600,
    email: 'melsir025@gmail.com',
    email_verified: true,
    ...payloadOverrides,
  };

  const signingInput = `${encodeBase64Url(JSON.stringify(header))}.${encodeBase64Url(
    JSON.stringify(payload)
  )}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(privateKey);
  return `${signingInput}.${encodeBase64Url(signature)}`;
}

const mockCertFetcher = async () => ({
  'test-kid-1': publicPem,
});

test('verifyOwnerFirebaseIdToken accepts valid cryptographically signed owner token', async () => {
  const token = signMockFirebaseJwt({});
  const claims = await verifyOwnerFirebaseIdToken(token, {
    expectedProjectId: 'gen-lang-client-0718629174',
    expectedOwnerEmail: 'melsir025@gmail.com',
    nowSec: 1_800_000_000,
    fetchCerts: mockCertFetcher,
  });

  assert.equal(claims.uid, 'owner-uid-123');
  assert.equal(claims.email, 'melsir025@gmail.com');
  assert.equal(claims.emailVerified, true);
});

test('verifyOwnerFirebaseIdToken rejects unauthorized email, unverified email, expired, and tampered tokens', async () => {
  const opts = {
    expectedProjectId: 'gen-lang-client-0718629174',
    expectedOwnerEmail: 'melsir025@gmail.com',
    nowSec: 1_800_000_000,
    fetchCerts: mockCertFetcher,
  };

  await assert.rejects(
    verifyOwnerFirebaseIdToken(signMockFirebaseJwt({ email: 'attacker@gmail.com' }), opts),
    /not authorized/i
  );

  await assert.rejects(
    verifyOwnerFirebaseIdToken(signMockFirebaseJwt({ email_verified: false }), opts),
    /verified/i
  );

  await assert.rejects(
    verifyOwnerFirebaseIdToken(signMockFirebaseJwt({ exp: 1_799_999_000 }), opts),
    /expired/i
  );

  await assert.rejects(
    verifyOwnerFirebaseIdToken(signMockFirebaseJwt({ aud: 'wrong-project' }), opts),
    /audience/i
  );

  const validToken = signMockFirebaseJwt({});
  const parts = validToken.split('.');
  const tamperedToken = `${parts[0]}.${parts[1]}.tamperedSignatureBytes`;
  await assert.rejects(verifyOwnerFirebaseIdToken(tamperedToken, opts), /signature/i);
});

test('sanitizeBlobPath prevents directory traversal and normalizes filenames cleanly', () => {
  assert.equal(sanitizeBlobPath('../../etc/passwd', '../secrets'), 'secrets/passwd');
  assert.equal(sanitizeBlobPath('Mizan Notes v1.2.apk', 'apps'), 'apps/Mizan-Notes-v1.2.apk');
  assert.equal(sanitizeBlobPrefix('../../apps/builds'), 'apps/builds');
  assert.equal(sanitizeBlobPrefix('   '), undefined);
});

test('isAllowedVercelBlobUrl permits only https *.blob.vercel-storage.com hosts', () => {
  assert.equal(
    isAllowedVercelBlobUrl('https://abc123.public.blob.vercel-storage.com/apps/mizan.apk'),
    true
  );
  assert.equal(isAllowedVercelBlobUrl('http://abc123.public.blob.vercel-storage.com/a.apk'), false);
  assert.equal(isAllowedVercelBlobUrl('https://evil.com/vercel-storage.com/a.apk'), false);
  assert.equal(isAllowedVercelBlobUrl('http://127.0.0.1:3000/api/health'), false);
});

test('toBlobWarehouseItem and buildDraftFromBlobItem infer metadata and app draft cleanly', () => {
  const item = toBlobWarehouseItem({
    url: 'https://demo.public.blob.vercel-storage.com/apps/wqt-timer-v2.1.apk',
    downloadUrl: 'https://demo.public.blob.vercel-storage.com/apps/wqt-timer-v2.1.apk?download=1',
    pathname: 'apps/wqt-timer-v2.1.apk',
    size: 4_200_000,
    uploadedAt: '2026-10-01T12:00:00.000Z',
  });

  assert.equal(item.fileName, 'wqt-timer-v2.1.apk');
  assert.equal(item.extension, 'apk');
  assert.equal(item.kind, 'package');
  assert.deepEqual(item.suggestedPlatforms, ['android']);
  assert.equal(item.suggestedTitle, 'Wqt Timer');

  const draft = buildDraftFromBlobItem(item);
  assert.equal(draft.status, 'published');
  assert.equal(draft.isSampleEntry, false);
  assert.equal(
    draft.downloadUrl,
    'https://demo.public.blob.vercel-storage.com/apps/wqt-timer-v2.1.apk?download=1'
  );
  assert.equal(draft.imageUrl, '');
});
