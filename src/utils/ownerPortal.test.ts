import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_OWNER_EMAIL,
  buildOwnerPortalUrl,
  getTodayDateKey,
  isOwnerPortalUrl,
  isVerifiedOwnerAccount,
  summarizeAnalytics,
  validateApplicationDraft,
} from './ownerPortal';

test('isOwnerPortalUrl detects private portal query params and hashes without exposing public routes', () => {
  assert.equal(isOwnerPortalUrl('?portal=owner', ''), true);
  assert.equal(isOwnerPortalUrl('?owner=1', ''), true);
  assert.equal(isOwnerPortalUrl('', '#/owner'), true);
  assert.equal(isOwnerPortalUrl('', '#/admin'), true);
  assert.equal(isOwnerPortalUrl('', '#applications'), false);
  assert.equal(isOwnerPortalUrl('', ''), false);
});

test('buildOwnerPortalUrl formats clean private owner login URL', () => {
  assert.equal(
    buildOwnerPortalUrl('https://familyapps.example/'),
    'https://familyapps.example/?portal=owner'
  );
});

test('isVerifiedOwnerAccount grants access exclusively to verified authorized owner email', () => {
  assert.equal(
    isVerifiedOwnerAccount({ email: AUTHORIZED_OWNER_EMAIL, emailVerified: true }),
    true
  );
  assert.equal(
    isVerifiedOwnerAccount({ email: AUTHORIZED_OWNER_EMAIL, emailVerified: false }),
    false
  );
  assert.equal(
    isVerifiedOwnerAccount({ email: 'visitor@example.com', emailVerified: true }),
    false
  );
  assert.equal(isVerifiedOwnerAccount(null), false);
});

test('summarizeAnalytics calculates accurate totals, percentages, peak day, and trend delta', () => {
  const summary = summarizeAnalytics([
    {
      dateKey: '2026-12-10',
      pageViews: 20,
      appViews: 8,
      gamePlays: 5,
      inquiriesCount: 1,
      arViews: 12,
      enViews: 8,
      nightViews: 10,
    },
    {
      dateKey: '2026-12-11',
      pageViews: 40,
      appViews: 16,
      gamePlays: 12,
      inquiriesCount: 2,
      arViews: 28,
      enViews: 12,
      nightViews: 20,
    },
  ]);

  assert.equal(summary.totalPageViews, 60);
  assert.equal(summary.totalAppViews, 24);
  assert.equal(summary.totalGamePlays, 17);
  assert.equal(summary.totalInquiries, 3);
  assert.equal(summary.arPercentage, 67);
  assert.equal(summary.nightPercentage, 50);
  assert.equal(summary.peakDateKey, '2026-12-11');
  assert.equal(summary.growthDeltaPercent, 100);
});

test('getTodayDateKey outputs YYYY-MM-DD format matching Firestore regex', () => {
  const key = getTodayDateKey(new Date('2026-12-13T10:00:00Z'));
  assert.equal(key, '2026-12-13');
});

test('validateApplicationDraft rejects unsafe download URLs and accepts valid entries', () => {
  const badUrl = validateApplicationDraft({
    id: 'test-app',
    slug: 'test-app',
    nameEn: 'Test App',
    nameAr: 'تطبيق تجريبي',
    taglineEn: 'Calm tool for notes',
    taglineAr: 'أداة هادئة للملاحظات',
    descriptionEn: 'A calm writing and daily planning environment.',
    descriptionAr: 'بيئة هادئة للكتابة والتنظيم اليومي.',
    category: 'productivity',
    status: 'published',
    platforms: ['web'],
    featuresEn: ['Fast editing'],
    featuresAr: ['تحرير سريع'],
    previewMode: 'notes',
    imageUrl: '',
    downloadUrl: 'javascript:alert(1)',
    isSampleEntry: false,
    featured: true,
    accentTone: 'emerald',
  });
  assert.ok(badUrl);

  const ok = validateApplicationDraft({
    id: 'test-app',
    slug: 'test-app',
    nameEn: 'Test App',
    nameAr: 'تطبيق تجريبي',
    taglineEn: 'Calm tool for notes',
    taglineAr: 'أداة هادئة للملاحظات',
    descriptionEn: 'A calm writing and daily planning environment.',
    descriptionAr: 'بيئة هادئة للكتابة والتنظيم اليومي.',
    category: 'productivity',
    status: 'published',
    platforms: ['web'],
    featuresEn: ['Fast editing'],
    featuresAr: ['تحرير سريع'],
    previewMode: 'notes',
    imageUrl: '',
    downloadUrl: 'https://apps.apple.com/example',
    isSampleEntry: false,
    featured: true,
    accentTone: 'emerald',
  });
  assert.equal(ok, null);

  const okProxyBlob = validateApplicationDraft({
    id: 'flash',
    slug: 'flash',
    nameEn: 'Flash',
    nameAr: 'فلاش',
    taglineEn: 'Instant flash spotlight utility',
    taglineAr: 'أداة إضاءة فورية موثوقة',
    descriptionEn: 'Private Blob APK release delivered safely through our proxy endpoint.',
    descriptionAr: 'حزمة تطبيق فلاش محفوظة داخل مخزن خاص ومربوطة بتسليم تلقائي آمن.',
    category: 'utility',
    status: 'published',
    platforms: ['android'],
    featuresEn: ['Instant switch'],
    featuresAr: ['تشغيل فوري'],
    previewMode: 'notes',
    imageUrl: '/api/blob/file?pathname=WIRD%2Fflash-cover.png',
    downloadUrl: '/api/blob/file?pathname=WIRD%2FFlash.apk&download=1',
    isSampleEntry: false,
    featured: true,
    accentTone: 'emerald',
  });
  assert.equal(okProxyBlob, null);
});
