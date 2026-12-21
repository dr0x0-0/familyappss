import test from 'node:test';
import assert from 'node:assert/strict';
import { APPLICATIONS_CATALOG } from '../data/applications';
import {
  countByStatus,
  filterApplications,
  sortApplicationsForShowcase,
} from './catalog';

test('filterApplications returns all 9 authentic ecosystem products with default filters', () => {
  const result = filterApplications(APPLICATIONS_CATALOG, {
    category: 'all',
    status: 'all',
    query: '',
  });
  assert.equal(result.length, 9);

  const expectedLinks: Record<string, string> = {
    wird: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk',
    'motivation-dose':
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/%D8%AC%D8%B1%D8%B9%D8%A9%20%D8%AA%D8%AD%D9%81%D9%8A%D8%B2%20.apk',
    'my-stories': 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/My%20Stories%20.apk',
    'modern-calculator':
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/uploads/آلة%20حاسبة%20حديثة1.apk',
  };

  for (const [slug, url] of Object.entries(expectedLinks)) {
    assert.equal(
      APPLICATIONS_CATALOG.find((app) => app.slug === slug)?.downloadUrl,
      url
    );
  }

  assert.equal(
    APPLICATIONS_CATALOG.filter((app) => !(app.slug in expectedLinks)).every(
      (app) => app.downloadUrl === null
    ),
    true
  );
});

test('filterApplications filters by category and status accurately', () => {
  const publishedUtilities = filterApplications(APPLICATIONS_CATALOG, {
    category: 'utility',
    status: 'published',
    query: '',
  });
  assert.equal(publishedUtilities.length, 2);
  assert.deepEqual(
    publishedUtilities.map((a) => a.id).sort(),
    ['modern-calculator', 'my-stories']
  );
});

test('filterApplications supports Arabic and English search queries across authentic products', () => {
  const arabicMatch = filterApplications(APPLICATIONS_CATALOG, {
    category: 'all',
    status: 'all',
    query: 'تعبيري',
  });
  assert.equal(arabicMatch.length, 1);
  assert.equal(arabicMatch[0]?.id, 'tabeeri');

  const calcMatch = filterApplications(APPLICATIONS_CATALOG, {
    category: 'all',
    status: 'all',
    query: 'آلة حاسبة حديثة',
  });
  assert.equal(calcMatch.length, 1);
  assert.equal(calcMatch[0]?.id, 'modern-calculator');

  const englishMatch = filterApplications(APPLICATIONS_CATALOG, {
    category: 'all',
    status: 'all',
    query: 'remembrance',
  });
  assert.equal(englishMatch.length, 1);
  assert.equal(englishMatch[0]?.id, 'wird');
});

test('countByStatus accurately tallies published, in_development, and planned apps', () => {
  const counts = countByStatus(APPLICATIONS_CATALOG);
  assert.equal(counts.published, 5);
  assert.equal(counts.in_development, 3);
  assert.equal(counts.planned, 1);
});

test('sortApplicationsForShowcase places featured and published entries first', () => {
  const sorted = sortApplicationsForShowcase(APPLICATIONS_CATALOG);
  assert.equal(sorted[0]?.featured, true);
  assert.equal(sorted[0]?.id, 'wird');
  assert.equal(sorted[sorted.length - 1]?.status, 'planned');
});
