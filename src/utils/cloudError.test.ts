import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCloudError } from './cloudError';

test('formatCloudError unwraps JSON-serialized handleFirestoreError permission errors without leaking JSON', () => {
  const wrapped = new Error(
    JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'write',
      path: 'promotions_board/promo-1',
      authInfo: { userId: 'u1', email: 'melsir025@gmail.com' },
    })
  );

  const arMsg = formatCloudError(wrapped, true);
  const enMsg = formatCloudError(wrapped, false);

  assert.ok(arMsg.includes('تم رفض الصلاحية'));
  assert.ok(!arMsg.startsWith('{'));
  assert.ok(!arMsg.includes('authInfo'));

  assert.ok(enMsg.includes('Permission denied'));
  assert.ok(!enMsg.startsWith('{'));
});

test('formatCloudError handles wrapped network/offline and index errors cleanly', () => {
  const offlineErr = new Error(
    JSON.stringify({
      error: 'Failed to get document because the client is offline.',
      operationType: 'get',
      path: 'dev_preferences/u1',
    })
  );
  assert.ok(formatCloudError(offlineErr, true).includes('اتصال'));
  assert.ok(formatCloudError(offlineErr, false).includes('unavailable'));

  const indexErr = new Error(
    JSON.stringify({
      error: 'The query requires an index. You can create it here: https://console.firebase.google.com/...',
      operationType: 'list',
      path: 'analytics_daily',
    })
  );
  assert.ok(formatCloudError(indexErr, true).includes('فهرس'));
  assert.ok(formatCloudError(indexErr, false).includes('index'));
});

test('formatCloudError never returns raw JSON even for unknown wrapped messages', () => {
  const unknownWrapped = new Error(
    JSON.stringify({
      error: 'Something unexpected happened on node 3',
      operationType: 'write',
    })
  );
  const msg = formatCloudError(unknownWrapped, false);
  assert.equal(msg, 'Something unexpected happened on node 3');
  assert.ok(!msg.startsWith('{'));

  const malformed = new Error('{"brokenJson": true');
  assert.equal(formatCloudError(malformed, true), 'تعذر إتمام العملية الآن.');
});
