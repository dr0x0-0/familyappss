import type { ApplicationItem, Language } from '../types/ecosystem';
import { WIRD_ROUTES, type WirdSubRoute } from '../data/wirdHqData';

export const CANONICAL_ORIGIN = 'https://familyappss.vercel.app';
export const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/og-brand.jpg`;
export const WIRD_OG_IMAGE = `${CANONICAL_ORIGIN}/wird/media/wird-icon.jpg`;

export interface CanonicalRouteInput {
  route:
    | 'home'
    | 'app'
    | 'wird'
    | 'universe'
    | 'theater'
    | 'exhibition'
    | 'compare'
    | 'download'
    | 'about'
    | 'privacy'
    | 'terms';
  appSlug?: string | null;
  wirdSubRoute?: WirdSubRoute;
}

/**
 * Resolves the exact indexable canonical URL for each route so subpages
 * (especially /wird/* and ?app=*) never collapse into the homepage canonical.
 */
export function resolveCanonicalUrl(input: CanonicalRouteInput): string {
  if (input.route === 'wird') {
    const safeSub =
      input.wirdSubRoute && input.wirdSubRoute !== 'not-found'
        ? input.wirdSubRoute
        : 'home';
    return `${CANONICAL_ORIGIN}${WIRD_ROUTES[safeSub]}`;
  }

  if (input.route === 'app' && input.appSlug) {
    return `${CANONICAL_ORIGIN}/?app=${encodeURIComponent(input.appSlug)}`;
  }

  if (input.route === 'download') {
    return input.appSlug
      ? `${CANONICAL_ORIGIN}/?page=download&app=${encodeURIComponent(input.appSlug)}`
      : `${CANONICAL_ORIGIN}/?page=download`;
  }

  if (
    input.route === 'about' ||
    input.route === 'privacy' ||
    input.route === 'terms' ||
    input.route === 'compare' ||
    input.route === 'universe'
  ) {
    return `${CANONICAL_ORIGIN}/?page=${input.route}`;
  }

  return `${CANONICAL_ORIGIN}/`;
}

export function buildWirdRouteSchema(
  subRoute: WirdSubRoute,
  lang: Language,
  canonicalUrl: string
): Record<string, unknown> {
  const safeSub = subRoute === 'not-found' ? 'home' : subRoute;
  const pageLabels: Record<Exclude<WirdSubRoute, 'not-found'>, { ar: string; en: string }> = {
    home: { ar: 'وِرد | WIRD', en: 'WIRD' },
    features: { ar: 'مميزات تطبيق وِرد', en: 'WIRD Features' },
    screenshots: { ar: 'لقطات شاشة وِرد', en: 'WIRD Screenshots' },
    rating: { ar: 'تقييم تطبيق وِرد', en: 'Rate WIRD' },
    reviews: { ar: 'آراء مستخدمي وِرد', en: 'WIRD Reviews' },
    updates: { ar: 'تحديثات تطبيق وِرد', en: 'WIRD Updates' },
    plus: { ar: 'WIRD Plus', en: 'WIRD Plus' },
    support: { ar: 'مركز دعم وِرد', en: 'WIRD Support' },
    download: { ar: 'تحميل تطبيق وِرد', en: 'Download WIRD' },
    privacy: { ar: 'سياسة خصوصية وِرد', en: 'WIRD Privacy Policy' },
  };

  const breadcrumbItems: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: lang === 'ar' ? 'تطبيقات العائلة · Family Apps' : 'Family Apps',
      item: `${CANONICAL_ORIGIN}/`,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: lang === 'ar' ? 'تطبيق وِرد (WIRD)' : 'WIRD App',
      item: `${CANONICAL_ORIGIN}/wird`,
    },
  ];

  if (safeSub !== 'home') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: lang === 'ar' ? pageLabels[safeSub].ar : pageLabels[safeSub].en,
      item: canonicalUrl,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${CANONICAL_ORIGIN}/wird#software`,
        name: 'وِرد — WIRD',
        alternateName: [
          'تطبيق وِرد',
          'تطبيق ورد',
          'WIRD App',
          'تطبيق صلاة وأذكار',
          'تطبيق القرآن الكريم ومواقيت الصلاة',
        ],
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Android',
        softwareVersion: '4.1',
        inLanguage: ['ar', 'en'],
        url: `${CANONICAL_ORIGIN}/wird`,
        downloadUrl: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk',
        image: WIRD_OG_IMAGE,
        description:
          lang === 'ar'
            ? 'تطبيق وِرد من منظومة تطبيقات العائلة Family Apps: القرآن الكريم (114 سورة)، مواقيت الصلاة الدقيقة والأذان والقبلة، موسوعة 203 ذكراً، المسبحة الإلكترونية، ومحراب الخشوع.'
            : 'WIRD by Family Apps: 114-surah Holy Quran with audio recitations, accurate prayer times, Adhan, Qibla, 203 daily Adhkar entries, tasbih, and Khushu sanctuary.',
        featureList:
          lang === 'ar'
            ? [
                'القرآن الكريم 114 سورة مع تلاوة ومزامنة حية للآيات',
                'مواقيت الصلاة الدقيقة حسب أم القرى والأذان وتنبيهات الصلاة',
                'بوصلة القبلة وأذكار الصباح والمساء (203 ذكراً)',
                'المسبحة الإلكترونية ومحراب الخشوع وركن رمضان',
              ]
            : [
                'Full 114-surah Holy Quran with audio reciters and ayah sync',
                'Accurate prayer times, Adhan alerts, and Qibla compass',
                '203 daily Adhkar and Supplications',
                'Interactive Tasbih and Khushu Sanctuary',
              ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ],
  };
}

export function buildAppPageSchema(
  app: ApplicationItem,
  lang: Language,
  canonicalUrl: string
): Record<string, unknown> {
  const categoryMap: Record<string, string> = {
    lifestyle: 'LifestyleApplication',
    utility: 'UtilitiesApplication',
    productivity: 'ProductivityApplication',
    education: 'EducationalApplication',
    entertainment: 'GameApplication',
    creative: 'DesignApplication',
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        '@id': `${canonicalUrl}#software`,
        name: lang === 'ar' ? app.name.ar : app.name.en,
        alternateName: [app.name.en, app.name.ar],
        applicationCategory: categoryMap[app.category] || 'UtilitiesApplication',
        operatingSystem: app.platforms.join(', '),
        inLanguage: ['ar', 'en'],
        url: canonicalUrl,
        description: lang === 'ar' ? app.description.ar : app.description.en,
        ...(app.downloadUrl
          ? {
              downloadUrl: app.downloadUrl,
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
              },
            }
          : {}),
        publisher: {
          '@id': `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: lang === 'ar' ? 'تطبيقات العائلة · Family Apps' : 'Family Apps',
            item: `${CANONICAL_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: lang === 'ar' ? app.name.ar : app.name.en,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertDynamicSchema(schema: Record<string, unknown> | null | undefined): void {
  const existing = document.head.querySelector<HTMLScriptElement>(
    'script[data-route-schema="true"]'
  );
  if (!schema) {
    existing?.remove();
    return;
  }
  const script = existing ?? document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-route-schema', 'true');
  script.textContent = JSON.stringify(schema);
  if (!existing) {
    document.head.appendChild(script);
  }
}

export function applyRouteSeoMeta(options: {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl?: string;
  schema?: Record<string, unknown> | null;
}): void {
  if (typeof document === 'undefined') return;

  const image = options.imageUrl || DEFAULT_OG_IMAGE;

  document.title = options.title;
  upsertCanonicalLink(options.canonicalUrl);

  upsertMetaTag('meta[name="description"]', 'name', 'description', options.description);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', options.title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', options.description);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', options.canonicalUrl);
  upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', image);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', options.title);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', options.description);
  upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);

  upsertDynamicSchema(options.schema ?? null);
}
