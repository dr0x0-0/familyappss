import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WIRD_UPDATE_MANIFEST,
  formatWirdUpdateJson,
  normalizeWirdUpdateManifest,
  parseWirdUpdateJson,
  WIRD_DOWNLOAD_PAGE_URL,
  WIRD_PAGE_URL,
} from './wirdUpdate.ts';

test('DEFAULT_WIRD_UPDATE_MANIFEST preserves exact WIRD 4.1 schema with live domain URLs', () => {
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.versionCode, 5);
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.versionName, '4.1');
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.title, 'الإصدار ٤.١ متاح الآن');
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.websiteUrl, WIRD_PAGE_URL);
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.downloadUrl, WIRD_DOWNLOAD_PAGE_URL);
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.publishedAt, '2027-03-01');
  assert.equal(DEFAULT_WIRD_UPDATE_MANIFEST.highlights.length, 2);
});

test('normalizeWirdUpdateManifest strips markup, rejects unsafe URLs, and clamps bounds', () => {
  const result = normalizeWirdUpdateManifest({
    versionCode: 9999999,
    versionName: '<b>4.2</b>',
    title: '<script>x</script>إصدار جديد',
    updateMessage: '  تحسين شامل  ',
    highlights: ['أول ميزة', '', 'ثاني ميزة'],
    websiteUrl: 'javascript:alert(1)',
    downloadUrl: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk',
    publishedAt: 'invalid-date',
  });

  assert.equal(result.versionCode, 999999);
  assert.equal(result.versionName, 'b4.2/b');
  assert.equal(result.title, 'scriptx/scriptإصدار جديد');
  assert.equal(result.updateMessage, 'تحسين شامل');
  assert.deepEqual(result.highlights, ['أول ميزة', 'ثاني ميزة']);
  assert.equal(result.websiteUrl, WIRD_PAGE_URL);
  assert.equal(
    result.downloadUrl,
    'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk'
  );
  assert.equal(result.publishedAt, DEFAULT_WIRD_UPDATE_MANIFEST.publishedAt);
});

test('parseWirdUpdateJson and formatWirdUpdateJson round-trip cleanly and reject invalid JSON', () => {
  const formatted = formatWirdUpdateJson(DEFAULT_WIRD_UPDATE_MANIFEST);
  const parsed = parseWirdUpdateJson(formatted);
  assert.equal(parsed.error, null);
  assert.deepEqual(parsed.manifest, DEFAULT_WIRD_UPDATE_MANIFEST);

  const bad = parseWirdUpdateJson('{not valid json');
  assert.equal(bad.manifest, null);
  assert.ok(bad.error);
});
