import test from 'node:test';
import assert from 'node:assert/strict';
import { COPY } from '../data/translations';
import {
  applyCopyOverrides,
  createDefaultSiteOverrides,
  DEFAULT_SECTION_ORDER,
  moveSectionInOrder,
  normalizeSectionOrder,
  sanitizeSiteOverrides,
  toggleSectionVisibility,
} from './siteOverrides';

test('normalizeSectionOrder preserves valid IDs and appends missing sections without duplicates', () => {
  const custom = ['catalog', 'hero', 'catalog', 'invalid_id'];
  const normalized = normalizeSectionOrder(custom);

  assert.equal(normalized[0], 'catalog');
  assert.equal(normalized[1], 'hero');
  assert.equal(normalized.length, DEFAULT_SECTION_ORDER.length);
  assert.equal(new Set(normalized).size, DEFAULT_SECTION_ORDER.length);
  assert.ok(!normalized.includes('invalid_id' as never));
});

test('normalizeSectionOrder retains active non-game sections and excludes arcade', () => {
  const custom = ['hero', 'promotions', 'arcade', 'custom_blocks', 'catalog'];
  const normalized = normalizeSectionOrder(custom);

  assert.ok(normalized.includes('promotions'));
  assert.ok(normalized.includes('custom_blocks'));
  assert.ok(!normalized.includes('arcade'));
  assert.equal(normalized[1], 'promotions');
  assert.equal(normalized[2], 'custom_blocks');
});

test('moveSectionInOrder shifts sections up and down safely at boundaries', () => {
  const movedDown = moveSectionInOrder(DEFAULT_SECTION_ORDER, 'hero', 'down');
  assert.equal(movedDown[0], 'catalog');
  assert.equal(movedDown[1], 'hero');

  const unchangedTop = moveSectionInOrder(DEFAULT_SECTION_ORDER, 'hero', 'up');
  assert.deepEqual(unchangedTop, DEFAULT_SECTION_ORDER);

  const unchangedBottom = moveSectionInOrder(DEFAULT_SECTION_ORDER, 'contact', 'down');
  assert.deepEqual(unchangedBottom, DEFAULT_SECTION_ORDER);
});

test('toggleSectionVisibility protects hero and toggles optional sections cleanly', () => {
  const afterHero = toggleSectionVisibility([], 'hero');
  assert.deepEqual(afterHero, []);

  const afterHide = toggleSectionVisibility([], 'ecosystem');
  assert.deepEqual(afterHide, ['ecosystem']);

  const afterShow = toggleSectionVisibility(['ecosystem', 'features'], 'ecosystem');
  assert.deepEqual(afterShow, ['features']);
});

test('sanitizeSiteOverrides enforces blueprint limits and strips unsafe markup', () => {
  const noisy = sanitizeSiteOverrides({
    brand: {
      ...createDefaultSiteOverrides().brand,
      nameAr: '<script>alert(1)</script>منظومتي',
      seoTitleEn: 'X'.repeat(300),
    },
    customBlocks: Array.from({ length: 14 }, (_, idx) => ({
      id: `blk_${idx}`,
      titleEn: `Block ${idx}`,
      titleAr: `قسم ${idx}`,
      bodyEn: 'Body',
      bodyAr: 'نص',
      badgeEn: 'New',
      badgeAr: 'جديد',
      ctaLabelEn: 'Go',
      ctaLabelAr: 'افتح',
      ctaUrl: '#catalog',
      imageUrl: '',
      placement: 'invalid' as never,
      tone: 'invalid' as never,
      active: true,
    })),
  });

  assert.equal(noisy.brand.seoTitleEn.length, 120);
  assert.ok(!noisy.brand.nameAr.includes('<script>'));
  assert.equal(noisy.customBlocks.length, 10);
  assert.equal(noisy.customBlocks[0].placement, 'middle');
  assert.equal(noisy.customBlocks[0].tone, 'emerald');
});

test('applyCopyOverrides overlays custom bilingual text while preserving defaults for blank fields', () => {
  const overrides = createDefaultSiteOverrides();
  overrides.hero.headlineAr = 'عنوان مباشر محدث بعد النشر';
  overrides.brand.copyrightAr = '© 2026 جميع الحقوق محفوظة لمنظومة العائلة';
  overrides.legal.aboutBodyEn = 'First live paragraph.\nSecond live paragraph.';

  const resolvedAr = applyCopyOverrides(COPY.ar, 'ar', overrides);
  assert.equal(resolvedAr.hero.headline, 'عنوان مباشر محدث بعد النشر');
  assert.equal(resolvedAr.hero.primaryCta, COPY.ar.hero.primaryCta);
  assert.equal(resolvedAr.footer.copyright, '© 2026 جميع الحقوق محفوظة لمنظومة العائلة');

  const resolvedEn = applyCopyOverrides(COPY.en, 'en', overrides);
  assert.deepEqual(resolvedEn.footer.legalContent.about.paragraphs, [
    'First live paragraph.',
    'Second live paragraph.',
  ]);
});

test('sanitizeSiteOverrides preserves paragraph newlines in legal body fields while stripping tags', () => {
  const sanitized = sanitizeSiteOverrides({
    legal: {
      ...createDefaultSiteOverrides().legal,
      privacyBodyEn: 'First paragraph.\n\n<b>Second paragraph.</b>\nThird line.',
      termsBodyAr: 'الفقرة الأولى\nالفقرة الثانية',
    },
  });

  assert.equal(sanitized.legal.privacyBodyEn, 'First paragraph.\n\nSecond paragraph.\nThird line.');
  assert.equal(sanitized.legal.termsBodyAr, 'الفقرة الأولى\nالفقرة الثانية');
});

