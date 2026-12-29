import assert from 'node:assert/strict';
import test from 'node:test';
import { APPLICATIONS_CATALOG } from '../data/applications';
import {
  buildAppPageSchema,
  buildWirdRouteSchema,
  CANONICAL_ORIGIN,
  resolveCanonicalUrl,
} from './seoMeta';

test('resolveCanonicalUrl assigns unique indexable canonical URLs for /wird/* and ?app=* routes', () => {
  assert.equal(resolveCanonicalUrl({ route: 'home' }), `${CANONICAL_ORIGIN}/`);
  assert.equal(
    resolveCanonicalUrl({ route: 'wird', wirdSubRoute: 'home' }),
    `${CANONICAL_ORIGIN}/wird`
  );
  assert.equal(
    resolveCanonicalUrl({ route: 'wird', wirdSubRoute: 'features' }),
    `${CANONICAL_ORIGIN}/wird/features`
  );
  assert.equal(
    resolveCanonicalUrl({ route: 'wird', wirdSubRoute: 'download' }),
    `${CANONICAL_ORIGIN}/wird/download`
  );
  assert.equal(
    resolveCanonicalUrl({ route: 'wird', wirdSubRoute: 'not-found' }),
    `${CANONICAL_ORIGIN}/wird`
  );
  assert.equal(
    resolveCanonicalUrl({ route: 'app', appSlug: 'family-app' }),
    `${CANONICAL_ORIGIN}/?app=family-app`
  );
  assert.equal(
    resolveCanonicalUrl({ route: 'app', appSlug: 'modern-calculator' }),
    `${CANONICAL_ORIGIN}/?app=modern-calculator`
  );
});

test('buildWirdRouteSchema generates valid SoftwareApplication and BreadcrumbList JSON-LD', () => {
  const schema = buildWirdRouteSchema(
    'features',
    'ar',
    `${CANONICAL_ORIGIN}/wird/features`
  ) as { '@graph': Array<Record<string, unknown>> };

  assert.equal(Array.isArray(schema['@graph']), true);
  assert.equal(schema['@graph'].length, 2);

  const software = schema['@graph'][0];
  assert.equal(software['@type'], 'SoftwareApplication');
  assert.equal(software.operatingSystem, 'Android');
  assert.ok(Array.isArray(software.alternateName));
  assert.ok((software.alternateName as string[]).includes('تطبيق صلاة وأذكار'));

  const breadcrumb = schema['@graph'][1];
  assert.equal(breadcrumb['@type'], 'BreadcrumbList');
  assert.equal((breadcrumb.itemListElement as unknown[]).length, 3);
});

test('buildAppPageSchema builds structured SoftwareApplication data for catalog apps', () => {
  const familyApp = APPLICATIONS_CATALOG.find((app) => app.slug === 'family-app');
  assert.ok(familyApp);
  const schema = buildAppPageSchema(
    familyApp,
    'ar',
    `${CANONICAL_ORIGIN}/?app=family-app`
  ) as { '@graph': Array<Record<string, unknown>> };

  const software = schema['@graph'][0];
  assert.equal(software['@type'], 'SoftwareApplication');
  assert.equal(software.name, 'تطبيق العائلة — Family App');
});
