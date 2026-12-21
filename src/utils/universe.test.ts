import assert from 'node:assert/strict';
import test from 'node:test';
import { APPLICATIONS_CATALOG } from '../data/applications';
import {
  ECOSYSTEM_TIMELINE_MILESTONES,
  GUIDED_UNIVERSE_TOUR,
  buildUniverseNodes,
  deriveAppRelationships,
  filterUniverseNodes,
  getAppTimelineMilestones,
  getTheaterProfile,
} from '../data/universeData';
import type { ApplicationItem } from '../types/ecosystem';

test('authentic 9-product catalog keeps unlinked apps null and verifies linked APK URLs', () => {
  assert.equal(APPLICATIONS_CATALOG.length, 9);
  const expectedLinks: Record<string, string> = {
    wird: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk',
    'motivation-dose':
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/%D8%AC%D8%B1%D8%B9%D8%A9%20%D8%AA%D8%AD%D9%81%D9%8A%D8%B2%20.apk',
    'my-stories': 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/My%20Stories%20.apk',
    'modern-calculator':
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/uploads/آلة%20حاسبة%20حديثة1.apk',
  };

  for (const app of APPLICATIONS_CATALOG) {
    if (app.slug in expectedLinks) {
      assert.equal(app.downloadUrl, expectedLinks[app.slug]);
    } else {
      assert.equal(app.downloadUrl, null, `Expected null downloadUrl for ${app.slug}`);
    }
    assert.ok(app.intendedAudience?.en, `Missing intendedAudience.en for ${app.slug}`);
    assert.ok(app.intendedAudience?.ar, `Missing intendedAudience.ar for ${app.slug}`);
  }
});

test('buildUniverseNodes lays out canonical 9 apps cleanly and supports dynamic admin-added apps', () => {
  const customAdminApp: ApplicationItem = {
    id: 'custom-cloud-app',
    slug: 'custom-cloud-app',
    name: { en: 'Custom Cloud App', ar: 'تطبيق سحابي مخصص' },
    tagline: { en: 'Added dynamically via OwnerDashboard', ar: 'مضاف من لوحة الإدارة' },
    description: { en: 'Custom admin test product', ar: 'وصف اختباري مضاف' },
    category: 'education',
    status: 'in_development',
    platforms: ['web'],
    features: { en: ['Dynamic support'], ar: ['دعم ديناميكي'] },
    previewMode: 'notes',
    downloadUrl: null,
    isSampleEntry: false,
    accentTone: 'emerald',
  };

  const nodes = buildUniverseNodes([...APPLICATIONS_CATALOG, customAdminApp]);
  assert.equal(nodes.length, 10);

  for (const node of nodes) {
    assert.ok(node.x >= 10 && node.x <= 90, `Node ${node.appId} x=${node.x} out of bounds`);
    assert.ok(node.y >= 10 && node.y <= 90, `Node ${node.appId} y=${node.y} out of bounds`);
    assert.ok(node.shortLabel.en.length > 0 && node.shortLabel.ar.length > 0);
  }
});

test('deriveAppRelationships includes curated pairs and links dynamic same-category apps', () => {
  const customEduApp: ApplicationItem = {
    id: 'alif-notes',
    slug: 'alif-notes',
    name: { en: 'Alif Notes', ar: 'ملاحظات ألف' },
    tagline: { en: 'Structured study cards', ar: 'بطاقات دراسة منظمة' },
    description: { en: 'Companion note project', ar: 'مشروع ملاحظات دراسي' },
    category: 'education',
    status: 'planned',
    platforms: ['web'],
    features: { en: ['Study outlines'], ar: ['ملخصات دراسية'] },
    previewMode: 'grid',
    downloadUrl: null,
    isSampleEntry: false,
    accentTone: 'gold',
  };

  const rels = deriveAppRelationships([...APPLICATIONS_CATALOG, customEduApp]);
  assert.ok(
    rels.some(
      (r) =>
        (r.fromId === 'wird' && r.toId === 'motivation-dose') ||
        (r.fromId === 'motivation-dose' && r.toId === 'wird')
    )
  );
  assert.ok(
    rels.some(
      (r) =>
        (r.fromId === 'alif-notes' && r.toId === 'darna-ai') ||
        (r.fromId === 'darna-ai' && r.toId === 'alif-notes')
    ),
    'Custom education app should dynamically relate to darna-ai'
  );
});

test('getTheaterProfile produces a complete 7-scene storytelling sequence', () => {
  for (const app of APPLICATIONS_CATALOG) {
    const profile = getTheaterProfile(app);
    assert.equal(profile.scenes.length, 7);
    assert.deepEqual(
      profile.scenes.map((s) => s.key),
      ['identity', 'purpose', 'experience', 'features', 'demo', 'availability', 'action']
    );
    assert.equal(profile.ambientChordHz.length, 3);
  }
});

test('filterUniverseNodes filters accurately by query, featured flag, status, and category', () => {
  const nodes = buildUniverseNodes(APPLICATIONS_CATALOG);

  const featured = filterUniverseNodes(nodes, '', 'featured', 'all');
  assert.ok(featured.every((n) => n.app.featured));
  assert.ok(featured.some((n) => n.app.slug === 'wird'));

  const upcoming = filterUniverseNodes(nodes, '', 'upcoming', 'all');
  assert.ok(upcoming.every((n) => n.app.status !== 'published'));
  assert.ok(upcoming.some((n) => n.app.slug === 'darna-ai'));

  const searchResult = filterUniverseNodes(nodes, 'whatsapp', 'free', 'all');
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0]?.app.slug, 'my-stories');
});

test('timeline milestones and guided tour steps contain verified honest content', () => {
  assert.ok(ECOSYSTEM_TIMELINE_MILESTONES.length >= 3);
  assert.ok(ECOSYSTEM_TIMELINE_MILESTONES.every((m) => m.verifiedFact));
  assert.equal(GUIDED_UNIVERSE_TOUR.length, 6);
  const darnaTimeline = getAppTimelineMilestones(
    APPLICATIONS_CATALOG.find((a) => a.slug === 'darna-ai')!
  );
  assert.equal(darnaTimeline.length, 3);
});
