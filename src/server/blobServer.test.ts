import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyOwnerFirebaseIdToken } from './firebaseAuthVerify';
import { BlobAccessError } from '@vercel/blob';
import {
  buildDraftFromBlobItem,
  inspectBlobTokenMeta,
  isAllowedVercelBlobUrl,
  isPrivateVercelBlobUrl,
  normalizeBlobToken,
  sanitizeBlobPath,
  sanitizeBlobPrefix,
  toBlobWarehouseItem,
} from './blobHelpers';
import {
  classifyBlobError,
  detectStoreAccessFromBlobs,
  isBlobAccessMismatchError,
  sanitizeLookupPathname,
} from './blobStoreUtils';
import { parseVideoUrl } from '../utils/mediaParser';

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

test('isAllowedVercelBlobUrl and isPrivateVercelBlobUrl classify Vercel Blob hosts safely', () => {
  assert.equal(
    isAllowedVercelBlobUrl('https://abc123.public.blob.vercel-storage.com/apps/mizan.apk'),
    true
  );
  assert.equal(
    isPrivateVercelBlobUrl('https://0dfgfyjcgjaoto6c.private.blob.vercel-storage.com/WIRD/WirdApp.apk'),
    true
  );
  assert.equal(
    isPrivateVercelBlobUrl('https://abc123.public.blob.vercel-storage.com/apps/mizan.apk'),
    false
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

  assert.equal(item.access, 'public');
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

test('toBlobWarehouseItem converts private Vercel Blob items to permanent /api/blob/file delivery links while retaining storageUrl', () => {
  const privateItem = toBlobWarehouseItem({
    url: 'https://0dfgfyjcgjaoto6c.private.blob.vercel-storage.com/WIRD/Flash%20%D9%81%D9%84%D8%A7%D8%B4%20%20(1).apk',
    downloadUrl:
      'https://0dfgfyjcgjaoto6c.private.blob.vercel-storage.com/WIRD/Flash%20%D9%81%D9%84%D8%A7%D8%B4%20%20(1).apk?download=1',
    pathname: 'WIRD/Flash فلاش  (1).apk',
    size: 8_450_000,
    uploadedAt: '2026-12-28T09:00:00.000Z',
  });

  assert.equal(privateItem.access, 'private');
  assert.equal(
    privateItem.storageUrl,
    'https://0dfgfyjcgjaoto6c.private.blob.vercel-storage.com/WIRD/Flash%20%D9%81%D9%84%D8%A7%D8%B4%20%20(1).apk'
  );
  assert.equal(
    privateItem.url,
    '/api/blob/file?pathname=WIRD%2FFlash%20%D9%81%D9%84%D8%A7%D8%B4%20%20(1).apk'
  );
  assert.equal(
    privateItem.downloadUrl,
    '/api/blob/file?pathname=WIRD%2FFlash%20%D9%81%D9%84%D8%A7%D8%B4%20%20(1).apk&download=1'
  );
});

test('sanitizeLookupPathname, detectStoreAccessFromBlobs, isBlobAccessMismatchError, and parseVideoUrl handle private store edge cases', () => {
  assert.equal(sanitizeLookupPathname('WIRD/Flash فلاش  (1).apk'), 'WIRD/Flash فلاش  (1).apk');
  assert.equal(sanitizeLookupPathname('/articles/blob.txt'), 'articles/blob.txt');
  assert.equal(sanitizeLookupPathname('../../etc/passwd'), null);
  assert.equal(sanitizeLookupPathname('https://evil.com/x.apk'), null);

  assert.equal(
    detectStoreAccessFromBlobs([
      { url: 'https://0dfgfyjcgjaoto6c.private.blob.vercel-storage.com/articles/blob.txt' },
    ]),
    'private'
  );
  assert.equal(
    detectStoreAccessFromBlobs([
      { url: 'https://demo.public.blob.vercel-storage.com/apps/wird.apk' },
    ]),
    'public'
  );
  assert.equal(detectStoreAccessFromBlobs([]), 'unknown');

  assert.equal(isBlobAccessMismatchError(new BlobAccessError()), true);
  assert.equal(
    isBlobAccessMismatchError(new Error('Vercel Blob: Cannot use public access on a private store')),
    true
  );

  assert.deepEqual(parseVideoUrl('/api/blob/file?pathname=promotions%2Fclip.mp4'), {
    kind: 'direct',
    src: '/api/blob/file?pathname=promotions%2Fclip.mp4',
  });
});

test('normalizeBlobToken strips quotes/env prefixes and inspectBlobTokenMeta avoids leaking secrets', () => {
  const cleanSample = 'vercel_blob_rw_0dfGFyjcGjaoto6c_SecretPart12345678';
  assert.equal(normalizeBlobToken(`"${cleanSample}"`), cleanSample);
  assert.equal(normalizeBlobToken(`  BLOB_READ_WRITE_TOKEN="${cleanSample}" \n`), cleanSample);
  assert.equal(normalizeBlobToken(`Bearer ${cleanSample}`), cleanSample);
  assert.equal(normalizeBlobToken('   '), null);
  assert.equal(normalizeBlobToken(undefined), null);

  const validMeta = inspectBlobTokenMeta(`"${cleanSample}"`);
  assert.deepEqual(validMeta, {
    present: true,
    format: 'rw',
    storeId: '0dfgfyjcgjaoto6c',
    expectedStoreId: '0dfgfyjcgjaoto6c',
    storeMatchesExpected: true,
  });
  assert.equal(JSON.stringify(validMeta).includes('SecretPart12345678'), false);

  const oldStoreMeta = inspectBlobTokenMeta('vercel_blob_rw_tcemuccrlwuagdqe_OldSecret999999');
  assert.equal(oldStoreMeta.present, true);
  assert.equal(oldStoreMeta.format, 'rw');
  assert.equal(oldStoreMeta.storeId, 'tcemuccrlwuagdqe');
  assert.equal(oldStoreMeta.storeMatchesExpected, false);
  assert.equal(JSON.stringify(oldStoreMeta).includes('OldSecret999999'), false);

  const clientMeta = inspectBlobTokenMeta('vercel_blob_client_abc123456');
  assert.equal(clientMeta.format, 'client');
  assert.equal(clientMeta.storeId, null);

  assert.equal(classifyBlobError(new BlobAccessError()), 'access_denied');
  assert.equal(classifyBlobError(new Error('This store does not exist.')), 'store_not_found');
});
