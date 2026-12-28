import { WIRD_ROUTES, WIRD_SEO_META, type WirdSubRoute } from '../data/wirdHqData';
import type { ApplicationItem, Language } from '../types/ecosystem';

export const SITE_URL = 'https://familyappss-familyapps.vercel.app';
export const SITE_NAME = 'Family Apps';
export const SITE_ALT_NAME = 'فاميلي أبس';
export const DEFAULT_OG_IMAGE_PATH = '/pwa-512x512.png';

export type MainPageKey = 'home' | 'about' | 'privacy' | 'terms' | 'compare' | 'download';

export interface MainPageMeta {
  path: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

export const MAIN_PAGE_META: Record<MainPageKey, MainPageMeta> = {
  home: {
    path: '/',
    titleAr: 'Family Apps — الموقع الرسمي لمنظومة التطبيقات الرقمية',
    titleEn: 'Family Apps — Official Digital Ecosystem',
    descAr:
      'الموقع الرسمي لمنظومة Family Apps، منصة مستقلة تضم تطبيقات رقمية للاستخدام اليومي والتعليم والإنتاجية، من أبرزها تطبيق وِرد (WIRD) للقرآن الكريم ومواقيت الصلاة والأذكار.',
    descEn:
      'The official website of Family Apps, an independent ecosystem of practical digital apps for daily life, learning, and productivity, featuring WIRD, Motivation Dose, My Stories, and more.',
  },
  about: {
    path: '/?page=about',
    titleAr: 'عن Family Apps — قصتنا والسجل التاريخي الرسمي',
    titleEn: 'About Family Apps — Our Story & Official Chronicle',
    descAr:
      'تعرّف على منظومة Family Apps: قصتها منذ التأسيس في يناير 2026، رسالة المطور، مبادئها، ومشاريعها الرقمية المتنوعة.',
    descEn:
      'Learn about Family Apps: its story since January 2026, the developer letter, core principles, and its diverse digital projects.',
  },
  privacy: {
    path: '/?page=privacy',
    titleAr: 'سياسة الخصوصية — Family Apps',
    titleEn: 'Privacy Policy — Family Apps',
    descAr:
      'ميثاق الخصوصية وحماية البيانات في منظومة Family Apps: لا خوادم تتبع، معالجة محلية على الجهاز، عزل أمني للتطبيقات، وحماية كاملة من الإعلانات.',
    descEn:
      'Family Apps privacy and data protection charter: no tracking servers, on-device processing, sandboxed isolation, and full protection from ad trackers.',
  },
  terms: {
    path: '/?page=terms',
    titleAr: 'شروط الاستخدام — Family Apps',
    titleEn: 'Terms of Service — Family Apps',
    descAr:
      'شروط وأحكام استخدام موقع Family Apps وتطبيقاتها: القبول بالشروط، الاستخدام المشروع، الملكية الفكرية، وحدود الضمان والتحديثات.',
    descEn:
      'Terms of service for the Family Apps website and applications: agreement, permissible usage, intellectual property, warranty scope, and updates.',
  },
  compare: {
    path: '/?page=compare',
    titleAr: 'مقارنة تطبيقات Family Apps — قارن المنتجات جنباً إلى جنب',
    titleEn: 'Compare Family Apps Products Side by Side',
    descAr:
      'قارن بين تطبيقات Family Apps مثل وِرد وجرعة تحفيز وقصصي والحاسب الحديث من حيث الغرض وحالة الإتاحة والقدرات الموثقة والمنصات المدعومة.',
    descEn:
      'Compare Family Apps products such as WIRD, Motivation Dose, My Stories, and Modern Calculator across purpose, availability stage, verified capabilities, and platforms.',
  },
  download: {
    path: '/?page=download',
    titleAr: 'مركز التحميل — تطبيقات Family Apps الرسمية',
    titleEn: 'Download Center — Official Family Apps Releases',
    descAr:
      'حمّل الإصدارات الرسمية لتطبيقات Family Apps: وِرد (WIRD) للقرآن والأذكار ومواقيت الصلاة، جرعة تحفيز، قصصي، الحاسب الحديث، والمزيد.',
    descEn:
      'Download official Family Apps releases including WIRD, Motivation Dose, My Stories, and Modern Calculator.',
  },
};

export interface PageSeo {
  title: string;
  description: string;
  canonicalPath: string;
  ogType: 'website' | 'article' | 'profile';
}

export function absoluteSiteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

function truncateDescription(text: string, maxLength = 168): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  const clipped = normalized.slice(0, maxLength);
  const lastSpace = clipped.lastIndexOf(' ');
  return `${(lastSpace > 80 ? clipped.slice(0, lastSpace) : clipped).trim()}…`;
}

export function getMainPageSeo(
  page: MainPageKey,
  lang: Language,
  overrides?: { title?: string; description?: string }
): PageSeo {
  const meta = MAIN_PAGE_META[page];
  return {
    title: overrides?.title?.trim() || (lang === 'ar' ? meta.titleAr : meta.titleEn),
    description: overrides?.description?.trim() || (lang === 'ar' ? meta.descAr : meta.descEn),
    canonicalPath: meta.path,
    ogType: 'website',
  };
}

export function formatAppDisplayName(app: Pick<ApplicationItem, 'name'>): string {
  const arName = app.name.ar.trim();
  const enName = app.name.en.trim();
  if (!enName || arName.toLowerCase().includes(enName.toLowerCase())) return arName || enName;
  if (!arName) return enName;
  return `${arName} (${enName})`;
}

export function getAppSeo(
  app: Pick<ApplicationItem, 'slug' | 'name' | 'tagline' | 'description'>,
  lang: Language
): PageSeo {
  const isAr = lang === 'ar';
  const title = isAr
    ? `${formatAppDisplayName(app)} — Family Apps`
    : `${app.name.en} — Family Apps`;
  const description = isAr
    ? `${app.tagline.ar} — ${app.description.ar}`
    : `${app.tagline.en} — ${app.description.en}`;
  return {
    title,
    description: truncateDescription(description),
    canonicalPath: `/?app=${encodeURIComponent(app.slug)}`,
    ogType: 'website',
  };
}

export function getWirdSeo(subRoute: WirdSubRoute, lang: Language): PageSeo {
  const meta = WIRD_SEO_META[subRoute];
  const route = subRoute === 'not-found' ? 'home' : subRoute;
  return {
    title: lang === 'ar' ? meta.titleAr : meta.titleEn,
    description: lang === 'ar' ? meta.descAr : meta.descEn,
    canonicalPath: WIRD_ROUTES[route],
    ogType: 'website',
  };
}
