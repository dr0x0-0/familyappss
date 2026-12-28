import { APPLICATIONS_CATALOG } from '../data/applications';
import {
  CHAPTER_1,
  CHRONICLE_HERO,
  DEVELOPER_LETTER,
  INTRO_STATEMENT,
} from '../data/aboutChronicle';
import {
  WIRD_FEATURES,
  WIRD_PLUS_COMPARISON,
  WIRD_PLUS_FAQ,
  WIRD_PRIMARY_NAV,
  WIRD_PRIVACY_SECTIONS,
  WIRD_ROUTES,
  WIRD_SEO_META,
  WIRD_SUPPORT_CATEGORIES,
  WIRD_SUPPORT_FAQ,
  type WirdSubRoute,
} from '../data/wirdHqData';
import type {
  AppCategory,
  AppPlatform,
  AppStatus,
  ApplicationItem,
} from '../types/ecosystem';
import {
  MAIN_PAGE_META,
  SITE_NAME,
  absoluteSiteUrl,
  formatAppDisplayName,
  getAppSeo,
  getMainPageSeo,
  getWirdSeo,
  type MainPageKey,
  type PageSeo,
} from './siteMeta';

export interface PrerenderPage {
  fileName: string;
  html: string;
}

const STATUS_LABEL_AR: Record<AppStatus, string> = {
  published: 'منشور ومتاح',
  in_development: 'قيد التطوير',
  planned: 'مخطط له',
};

const CATEGORY_LABEL_AR: Record<AppCategory, string> = {
  productivity: 'الإنتاجية',
  utility: 'الأدوات',
  creative: 'الإبداع',
  education: 'التعليم',
  entertainment: 'الترفيه',
  lifestyle: 'أسلوب الحياة',
};

const PLATFORM_LABEL_AR: Record<AppPlatform, string> = {
  android: 'أندرويد',
  ios: 'iOS',
  web: 'الويب',
  macos: 'macOS',
};

const SCHEMA_APP_CATEGORY: Record<AppCategory, string> = {
  productivity: 'ProductivityApplication',
  utility: 'UtilitiesApplication',
  creative: 'DesignApplication',
  education: 'EducationalApplication',
  entertainment: 'EntertainmentApplication',
  lifestyle: 'LifestyleApplication',
};

const MAIN_NAV_LINKS = [
  { href: '/', label: 'الرئيسية' },
  { href: '/?page=about', label: 'عن المنصة' },
  { href: '/?page=compare', label: 'المقارنة' },
  { href: '/?page=download', label: 'مركز التحميل' },
  { href: '/wird', label: 'وِرد WIRD' },
];

const PRERENDER_STYLES = `
.seo-prerender{max-width:980px;margin:0 auto;padding:2rem 1.25rem 3rem;line-height:1.75;color:#18221D;font-family:'IBM Plex Sans Arabic','Plus Jakarta Sans',system-ui,-apple-system,sans-serif}
.seo-prerender *{box-sizing:border-box}
.seo-prerender a{color:#174D38}
.seo-prerender header{display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center;justify-content:space-between;padding-bottom:1rem;margin-bottom:1.5rem;border-bottom:1px solid rgba(24,34,29,.14)}
.seo-prerender nav{display:flex;flex-wrap:wrap;gap:.5rem 1rem;font-size:.9rem}
.seo-prerender h1{font-size:1.9rem;line-height:1.3;margin:.25rem 0 .75rem}
.seo-prerender h2{font-size:1.35rem;line-height:1.4;margin:2rem 0 .75rem}
.seo-prerender h3{font-size:1.05rem;margin:1rem 0 .35rem}
.seo-prerender p,.seo-prerender li{font-size:.98rem}
.seo-prerender ul{padding-inline-start:1.25rem}
.seo-prerender article{border:1px solid rgba(24,34,29,.14);border-radius:14px;background:#fff;padding:1rem 1.25rem;margin:.75rem 0}
.seo-prerender table{width:100%;border-collapse:collapse;font-size:.9rem;margin-top:1rem}
.seo-prerender th,.seo-prerender td{border:1px solid rgba(24,34,29,.14);padding:.5rem .65rem;text-align:start;vertical-align:top}
.seo-prerender th{background:#E9DFC8}
.seo-prerender footer{margin-top:2.5rem;padding-top:1rem;border-top:1px solid rgba(24,34,29,.14);font-size:.85rem}
.seo-prerender .seo-kicker{font-size:.8rem;font-weight:700;color:#174D38;margin:0}
`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function listHtml(items: string[]): string {
  if (items.length === 0) return '';
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function appHref(app: ApplicationItem): string {
  return app.slug === 'wird' ? '/wird' : `/?app=${encodeURIComponent(app.slug)}`;
}

function mainHeader(): string {
  const links = MAIN_NAV_LINKS.map(
    (item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`
  ).join('');
  return `<header><a href="/"><strong>Family Apps</strong></a><nav aria-label="التنقل الرئيسي">${links}</nav></header>`;
}

function mainFooter(): string {
  return `<footer><p>© 2026 Family Apps — منظومة التطبيقات الرقمية المستقلة. <a href="/?page=privacy">سياسة الخصوصية</a> · <a href="/?page=terms">شروط الاستخدام</a> · <a href="/?page=about">عن المنصة</a></p></footer>`;
}

function homeBody(): string {
  const intro = INTRO_STATEMENT.paragraphs
    .slice(0, 2)
    .map((paragraph) => `<p>${escapeHtml(paragraph.ar)}</p>`)
    .join('');

  const appCards = APPLICATIONS_CATALOG.map((app) => {
    const capabilities = app.implementedCapabilities?.ar ?? [];
    return `<article>
      <h3><a href="${appHref(app)}">${escapeHtml(formatAppDisplayName(app))}</a></h3>
      <p>${escapeHtml(app.tagline.ar)}</p>
      <p>${escapeHtml(app.description.ar)}</p>
      <p><strong>الحالة:</strong> ${STATUS_LABEL_AR[app.status]} · <strong>المجال:</strong> ${CATEGORY_LABEL_AR[app.category]}</p>
      ${capabilities.length > 0 ? `<p><strong>أبرز القدرات:</strong></p>${listHtml(capabilities)}` : ''}
      <p><a href="${appHref(app)}">صفحة التطبيق</a></p>
    </article>`;
  }).join('');

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">منظومة تطبيقات رقمية مستقلة</p>
    <h1>Family Apps — منظومة التطبيقات الرقمية المستقلة</h1>
    <p>الموقع الرسمي لمنظومة Family Apps، منصة مستقلة تضم مجموعة من التطبيقات الرقمية الموجهة للاستخدام اليومي والتعليم والإنتاجية، ومن أبرزها تطبيق وِرد (WIRD) للقرآن الكريم ومواقيت الصلاة والأذكار.</p>
    ${intro}
    <p><a href="/?page=download">مركز التحميل</a> · <a href="/wird">تطبيق وِرد (WIRD)</a> · <a href="/?page=about">عن المنصة</a> · <a href="/?page=compare">مقارنة التطبيقات</a></p>
    <h2 id="applications">تطبيقات Family Apps</h2>
    ${appCards}
    <h2>صفحات رسمية</h2>
    <ul>
      <li><a href="/?page=about">عن Family Apps — السجل التاريخي الرسمي</a></li>
      <li><a href="/?page=compare">مقارنة تطبيقات المنظومة جنباً إلى جنب</a></li>
      <li><a href="/?page=download">مركز التحميل الرسمي</a></li>
      <li><a href="/wird">المقر الرقمي الرسمي لتطبيق وِرد (WIRD)</a></li>
      <li><a href="/?page=privacy">سياسة الخصوصية</a></li>
      <li><a href="/?page=terms">شروط الاستخدام</a></li>
    </ul>
  </main>
  ${mainFooter()}`;
}

function aboutBody(): string {
  const intro = INTRO_STATEMENT.paragraphs
    .map((paragraph) => `<p>${escapeHtml(paragraph.ar)}</p>`)
    .join('');
  const letter = DEVELOPER_LETTER.paragraphs
    .map((paragraph) => `<p>${escapeHtml(paragraph.ar)}</p>`)
    .join('');

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">${escapeHtml(CHRONICLE_HERO.brand)} · ${escapeHtml(CHRONICLE_HERO.period.ar)}</p>
    <h1>عن Family Apps — ${escapeHtml(CHRONICLE_HERO.mainTitle.ar)}</h1>
    <p>${escapeHtml(CHRONICLE_HERO.subtitle.ar)} — ${escapeHtml(CHRONICLE_HERO.sloganAr)}</p>
    <h2>كلمة تعريفية</h2>
    ${intro}
    <h2>${escapeHtml(DEVELOPER_LETTER.kicker.ar)}</h2>
    ${letter}
    <p><strong>${escapeHtml(DEVELOPER_LETTER.author)}</strong> — ${escapeHtml(DEVELOPER_LETTER.role.ar)}</p>
    <h2>${escapeHtml(CHAPTER_1.title.ar)} — ${escapeHtml(CHAPTER_1.subtitle.ar)}</h2>
    <p>${escapeHtml(CHAPTER_1.principlesLead.ar)}</p>
    ${listHtml(CHAPTER_1.principles.map((principle) => principle.ar))}
    <p><a href="/">العودة إلى الرئيسية</a> · <a href="/?page=privacy">سياسة الخصوصية</a> · <a href="/?page=terms">شروط الاستخدام</a></p>
  </main>
  ${mainFooter()}`;
}

function privacyBody(): string {
  const guarantees = [
    {
      title: 'صفر خوادم تتبع وتجسس',
      desc: 'لا تجمع تطبيقاتنا سجلات نشاطك أو نقراتك ولا ترسل مستنداتك لأي خادم خارجي. كل عملك يظل محلياً بأمان تام على جهازك.',
    },
    {
      title: 'عزل أمني مشفر (Sandbox)',
      desc: 'يعمل كل تطبيق في بيئة تشغيل معزولة، مما يمنع تسرّب البيانات بين التطبيقات أو إجراء اتصالات شبكة غير مصرح بها.',
    },
    {
      title: 'حصانة كاملة من الإعلانات',
      desc: 'منظومتنا مصممة على احترام عقل ووقت المستخدم؛ فلا وجود لرموز الإعلانات أو معرّفات التتبع التجاري أو سماسرة البيانات.',
    },
    {
      title: 'التحقق من سلامة الإصدارات',
      desc: 'تُنشر روابط التنزيل المعتمدة داخل صفحة كل تطبيق بعد المراجعة الرسمية والتأكد من سلامة المصدر ورقم الإصدار.',
    },
  ];
  const articles = [
    {
      title: 'مبدأ الحد الأدنى من البيانات',
      body: 'تعتمد منظومة Family Apps على تقليل جمع البيانات إلى أضيق نطاق ممكن. وتُحفظ تفضيلات العرض واللغة محلياً على جهاز المستخدم، دون إنشاء ملفات تتبع شخصية أو بيع أي معلومات لأطراف خارجية.',
    },
    {
      title: 'قنوات النشر الرسمية ومراجعة الحزم',
      body: 'تُتاح روابط التنزيل الفعلية حصرياً داخل صفحة التطبيق المعتمد وبعد مراجعة رقم الإصدار وتاريخ التحديث والملاحظات الفنية، منعاً لانتشار أي روابط غير رسمية أو غير موثقة.',
    },
    {
      title: 'التواصل الطوعي وسرية الاستفسارات',
      body: 'عندما تتواصل معنا عبر نموذج الاتصال الرسمي، تُحفظ رسالتك بضوابط صلاحية مقيدة بحيث لا يطّلع عليها سوى إدارة المنصة للرد على استفسارك، ولا تُشارك أو تُباع لأي جهة خارجية.',
    },
  ];

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">الوثيقة الرسمية للخصوصية وحماية البيانات</p>
    <h1>ميثاق الخصوصية وحماية البيانات</h1>
    <p>وُضعت هذه الوثيقة الرسمية بإشراف المؤسس Mohammed Elsir، لتوضيح التزام منظومة Family Apps بحماية خصوصية المستخدم وتحديد أسلوب التعامل مع البيانات والمراسلات.</p>
    <p>الاعتماد: يناير 2026 · النطاق: كافة تطبيقات المنصة · الحالة: سارية</p>
    <h2>المبادئ الأساسية للخصوصية والأمان</h2>
    ${guarantees
      .map(
        (item) =>
          `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.desc)}</p></article>`
      )
      .join('')}
    <h2>التزامات الخصوصية التفصيلية</h2>
    ${articles
      .map(
        (item, index) =>
          `<article><h3>${String(index + 1).padStart(2, '0')}. ${escapeHtml(item.title)}</h3><p>${escapeHtml(item.body)}</p></article>`
      )
      .join('')}
    <p>«نلتزم في منظومة Family Apps منذ تأسيسها في يناير 2026 بصون خصوصية المستخدم وتقديم وثائق واضحة وشروط شفافة لجميع التطبيقات.» — Mohammed Elsir، المؤسس والمدير التنفيذي.</p>
    <p><a href="/?page=terms">شروط الاستخدام</a> · <a href="/?page=about">عن المنصة</a> · <a href="/">العودة إلى الرئيسية</a></p>
  </main>
  ${mainFooter()}`;
}

function termsBody(): string {
  const sections = [
    {
      title: 'الميثاق الأساسي والقبول بالشروط',
      body: 'باستخدامك لمنظومة Family Apps أو تنزيلك لأي تطبيق عبر بوابتها الآمنة، فإنك توافق على الالتزام بهذه الشروط الصادرة والمعتمدة منذ تأسيس المنظومة في يناير 2026. وفي المقابل تضمن لك المنظومة برمجيات متقنة تحترم وقتك وخصوصيتك الكاملة.',
    },
    {
      title: 'الاستخدام المشروع وقنوات التوزيع',
      body: 'تُمنح رخصة استخدام شخصية غير حصرية للتطبيقات المتاحة. وتُنشر روابط التنزيل المعتمدة داخل صفحة كل تطبيق بعد التحقق من سلامة الإصدار وتاريخه، ويُحظر إساءة استخدام البرمجيات أو استغلالها في أنشطة ضارة.',
    },
    {
      title: 'الملكية الفكرية وحقوق المحتوى',
      body: 'جميع التصاميم والهوية البصرية والنصوص التحريرية واللقطات الرسمية التابعة لمنظومة Family Apps هي حقوق فكرية محفوظة للمؤسس والمدير التنفيذي Mohammed Elsir.',
    },
    {
      title: 'استقلالية التشغيل ونطاق الضمان',
      body: 'تُتاح التطبيقات بعد المراجعة الفنية وتُقدَّم وفق نطاق الاستخدام الموصوف في صفحة كل تطبيق، مع بيان واضح لحالة كل مشروع سواء أكان منشوراً أم قيد التطوير أم مخططاً له.',
    },
    {
      title: 'الإدارة والتحديثات',
      body: 'يحتفظ المؤسس والمدير التنفيذي Mohammed Elsir بحق تطوير التطبيقات وتحديث خصائصها أو تعديل هذه الشروط بما يحافظ على وضوح الخدمة وسلامة المنظومة.',
    },
  ];

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">الوثيقة الرسمية لشروط وأحكام الاستخدام</p>
    <h1>شروط وأحكام استخدام المنصة</h1>
    <p>تحدد هذه الوثيقة القانونية الضوابط المعتمدة لاستخدام موقع Family Apps وتطبيقاته، بإشراف المؤسس والمدير التنفيذي Mohammed Elsir منذ يناير 2026.</p>
    <p>الإصدار: 2026.1 · النفاذ: ساري · معتمدة رسمياً</p>
    <h2>بنود الشروط والأحكام</h2>
    ${sections
      .map(
        (section, index) =>
          `<article><h3>${String(index + 1).padStart(2, '0')}. ${escapeHtml(section.title)}</h3><p>${escapeHtml(section.body)}</p></article>`
      )
      .join('')}
    <p>أُعدت هذه الشروط واعتُمدت بإشراف مباشر من المؤسس والمدير التنفيذي Mohammed Elsir لضمان استخدام واضح وآمن لكافة مستخدمي المنظومة.</p>
    <p><a href="/?page=privacy">سياسة الخصوصية</a> · <a href="/?page=about">عن المنصة</a> · <a href="/">العودة إلى الرئيسية</a></p>
  </main>
  ${mainFooter()}`;
}

function compareBody(): string {
  const rows = APPLICATIONS_CATALOG.map(
    (app) => `<tr>
      <td><a href="${appHref(app)}">${escapeHtml(formatAppDisplayName(app))}</a></td>
      <td>${escapeHtml(app.tagline.ar)}</td>
      <td>${STATUS_LABEL_AR[app.status]}</td>
      <td>${escapeHtml(app.platforms.map((platform) => PLATFORM_LABEL_AR[platform] ?? platform).join('، '))}</td>
      <td>${escapeHtml(app.intendedAudience?.ar || CATEGORY_LABEL_AR[app.category])}</td>
    </tr>`
  ).join('');

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">مقارنة شفافة وموضوعية</p>
    <h1>قارن بين منتجات المنظومة جنباً إلى جنب</h1>
    <p>استعرض مقارنة واضحة بين تطبيقات Family Apps من حيث الغرض، حالة التطوير الحقيقية، القدرات الموثقة، الجمهور المستهدف، والمنصات المدعومة — دون تقييمات وهمية.</p>
    <table>
      <thead><tr><th>التطبيق</th><th>الغرض الأساسي</th><th>حالة الإتاحة</th><th>المنصات المدعومة</th><th>الجمهور المستهدف</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p><a href="/?page=download">مركز التحميل</a> · <a href="/?page=about">عن المنصة</a> · <a href="/">العودة إلى الرئيسية</a></p>
  </main>
  ${mainFooter()}`;
}

function downloadBody(): string {
  const cards = APPLICATIONS_CATALOG.map((app) => {
    const downloadLink = app.downloadUrl
      ? `<p><a href="${escapeHtml(app.downloadUrl)}" rel="noopener">تحميل ${escapeHtml(app.name.ar)} (APK)</a></p>`
      : `<p>${app.status === 'published' ? 'رابط التنزيل الرسمي متاح داخل صفحة التطبيق.' : 'التطبيق قيد التطوير ولم يصدر بعد.'}</p>`;
    return `<article>
      <h3><a href="${appHref(app)}">${escapeHtml(formatAppDisplayName(app))}</a></h3>
      <p>${escapeHtml(app.tagline.ar)}</p>
      <p><strong>الحالة:</strong> ${STATUS_LABEL_AR[app.status]} · <strong>المنصات:</strong> ${escapeHtml(app.platforms.map((platform) => PLATFORM_LABEL_AR[platform] ?? platform).join('، '))}</p>
      ${downloadLink}
      <p><a href="${appHref(app)}">تفاصيل التطبيق</a></p>
    </article>`;
  }).join('');

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">حزم معتمدة رسمياً</p>
    <h1>مركز التحميل الرسمي — تطبيقات Family Apps</h1>
    <p>حمّل الإصدارات الرسمية لتطبيقات Family Apps من مصادرها المعتمدة. تُنشر روابط التنزيل داخل صفحة كل تطبيق بعد التحقق من سلامة الإصدار ورقم التحديث.</p>
    <p><a href="/wird/download">صفحة تحميل وِرد (WIRD) الرسمية</a></p>
    ${cards}
    <p><a href="/?page=privacy">سياسة الخصوصية</a> · <a href="/?page=terms">شروط الاستخدام</a> · <a href="/">العودة إلى الرئيسية</a></p>
  </main>
  ${mainFooter()}`;
}

const WIRD_H1: Record<Exclude<WirdSubRoute, 'not-found'>, string> = {
  home: 'وِرد (WIRD) — القرآن الكريم، مواقيت الصلاة، والأذكار اليومية',
  features: 'مميزات تطبيق وِرد (WIRD)',
  screenshots: 'لقطات من واجهات تطبيق وِرد (WIRD)',
  rating: 'قيّم تجربتك مع تطبيق وِرد (WIRD)',
  reviews: 'ماذا يقول مستخدمو وِرد (WIRD)؟',
  updates: 'أخبار وتحديثات وِرد (WIRD)',
  plus: 'WIRD Plus — مزايا إضافية مع بقاء الأساسيات مجانية',
  support: 'مركز دعم وِرد (WIRD)',
  download: 'تحميل تطبيق وِرد (WIRD) — الإصدار الرسمي',
  privacy: 'سياسة الخصوصية — وِرد (WIRD)',
};

function wirdHeader(): string {
  const navLinks = WIRD_PRIMARY_NAV.map(
    (item) => `<a href="${item.path}">${escapeHtml(item.labelAr)}</a>`
  ).join('');
  return `<header><a href="/wird"><strong>WIRD | وِرد</strong></a><nav aria-label="التنقل داخل موقع وِرد">${navLinks}<a href="/wird/download">تحميل</a><a href="/">Family Apps</a></nav></header>`;
}

function wirdFooter(): string {
  return `<footer><p>WIRD | وِرد — تطبيق من منظومة Family Apps. <a href="/wird/privacy">سياسة الخصوصية</a> · <a href="/wird/support">مركز الدعم</a> · <a href="/">العودة إلى Family Apps</a></p></footer>`;
}

function wirdBody(route: Exclude<WirdSubRoute, 'not-found'>): string {
  const meta = WIRD_SEO_META[route];
  const featureCards = (items: typeof WIRD_FEATURES) =>
    items
      .map(
        (feature) =>
          `<article><h3>${escapeHtml(feature.titleAr)}</h3><p>${escapeHtml(feature.summaryAr)}</p></article>`
      )
      .join('');

  let content = '';
  switch (route) {
    case 'home':
      content = `
        <h2>أبرز مميزات وِرد</h2>
        ${featureCards(WIRD_FEATURES.slice(0, 8))}
        <p><a href="/wird/features">استعرض جميع المميزات</a> · <a href="/wird/download">تحميل وِرد</a> · <a href="/wird/plus">تعرّف على WIRD Plus</a> · <a href="/wird/support">مركز الدعم</a></p>`;
      break;
    case 'features':
      content = `<h2>قائمة مميزات وِرد</h2>${featureCards(WIRD_FEATURES)}<p><a href="/wird/download">تحميل وِرد</a></p>`;
      break;
    case 'screenshots':
      content = `<h2>معرض واجهات وِرد</h2><p>يعرض هذا المعرض الرسمي لقطات واجهات تطبيق وِرد. يمكنك التعرف على طريقة عرض القرآن الكريم والأذكار ومواقيت الصلاة من خلال صفحة المميزات.</p><p><a href="/wird/features">مميزات وِرد</a> · <a href="/wird/download">تحميل وِرد</a></p>`;
      break;
    case 'rating':
      content = `<h2>شارك تقييمك</h2><p>يسعدنا معرفة رأيك في تجربة استخدام تطبيق وِرد. يمكنك إرسال تقييمك وملاحظاتك واقتراحاتك عبر صفحة التقييم الرسمية.</p><p><a href="/wird/reviews">آراء المستخدمين</a> · <a href="/wird/support">مركز الدعم</a></p>`;
      break;
    case 'reviews':
      content = `<h2>آراء وتجارب المستخدمين</h2><p>مساحة مخصصة لآراء وتجارب مستخدمي تطبيق وِرد بعد المراجعة والتحقق، لضمان أصالة المحتوى وحجب أي محتوى غير مناسب.</p><p><a href="/wird/rating">أرسل تقييمك</a> · <a href="/wird/support">مركز الدعم</a></p>`;
      break;
    case 'updates':
      content = `<h2>أحدث الإصدارات والتحديثات</h2><p>تابع أحدث إصدارات تطبيق وِرد وسجل التغييرات والأخبار الرسمية. يمكنك دائماً الاطلاع على الإصدار الرسمي الحالي من صفحة التحميل.</p><p><a href="/wird/download">تحميل أحدث إصدار</a> · <a href="/wird/support">مركز الدعم</a></p>`;
      break;
    case 'plus':
      content = `
        <h2>مقارنة المزايا بين النسخة المجانية و WIRD Plus</h2>
        ${WIRD_PLUS_COMPARISON.map(
          (benefit) =>
            `<article><h3>${escapeHtml(benefit.titleAr)}</h3><p>${escapeHtml(benefit.descriptionAr)}</p><p><strong>متاح مجاناً:</strong> ${benefit.freeIncluded ? 'نعم' : 'لا'} · <strong>ضمن WIRD Plus:</strong> ${benefit.plusIncluded ? 'نعم' : 'لا'}${benefit.statusNoteAr ? ` · ${escapeHtml(benefit.statusNoteAr)}` : ''}</p></article>`
        ).join('')}
        <h2>الأسئلة الشائعة حول WIRD Plus</h2>
        ${WIRD_PLUS_FAQ.map(
          (faq) => `<article><h3>${escapeHtml(faq.qAr)}</h3><p>${escapeHtml(faq.aAr)}</p></article>`
        ).join('')}`;
      break;
    case 'support':
      content = `
        <h2>فئات الدعم</h2>
        ${listHtml(WIRD_SUPPORT_CATEGORIES.map((category) => category.labelAr))}
        <h2>الأسئلة الشائعة</h2>
        ${WIRD_SUPPORT_FAQ.map(
          (faq) => `<article><h3>${escapeHtml(faq.qAr)}</h3><p>${escapeHtml(faq.aAr)}</p></article>`
        ).join('')}`;
      break;
    case 'download': {
      const wirdApp = APPLICATIONS_CATALOG.find((app) => app.slug === 'wird');
      const apkUrl = wirdApp?.downloadUrl || '';
      content = `
        <h2>تحميل وِرد لأجهزة أندرويد</h2>
        <p>احصل على الإصدار الرسمي من تطبيق وِرد مباشرة من الرابط المعتمد. يُنصح بمراجعة صفحة التحديثات لمتابعة أحدث إصدار.</p>
        ${apkUrl ? `<p><a href="${escapeHtml(apkUrl)}" rel="noopener">تحميل ملف WIRD APK</a></p>` : ''}
        <p><a href="/wird/updates">أخبار وتحديثات وِرد</a> · <a href="/wird/features">مميزات وِرد</a> · <a href="/?page=download">مركز تحميل Family Apps</a></p>`;
      break;
    }
    case 'privacy':
      content = `
        <h2>بنود سياسة الخصوصية</h2>
        ${WIRD_PRIVACY_SECTIONS.map(
          (section) =>
            `<article><h3>${escapeHtml(section.titleAr)}</h3><p>${escapeHtml(section.bodyAr)}</p></article>`
        ).join('')}
        <p><a href="/wird/support">مركز الدعم</a> · <a href="/?page=privacy">ميثاق الخصوصية العام</a></p>`;
      break;
  }

  return `${wirdHeader()}
  <main>
    <p class="seo-kicker">المقر الرقمي الرسمي لتطبيق وِرد من Family Apps</p>
    <h1>${escapeHtml(WIRD_H1[route])}</h1>
    <p>${escapeHtml(meta.descAr)}</p>
    ${content}
  </main>
  ${wirdFooter()}`;
}

function appBody(app: ApplicationItem): string {
  const otherApps = APPLICATIONS_CATALOG.filter((item) => item.slug !== app.slug)
    .map((item) => `<li><a href="${appHref(item)}">${escapeHtml(item.name.ar)} (${escapeHtml(item.name.en)})</a></li>`)
    .join('');

  return `${mainHeader()}
  <main>
    <p class="seo-kicker">${escapeHtml(CATEGORY_LABEL_AR[app.category])} · ${STATUS_LABEL_AR[app.status]}</p>
    <h1>${escapeHtml(formatAppDisplayName(app))}</h1>
    <p>${escapeHtml(app.tagline.ar)}</p>
    <p>${escapeHtml(app.description.ar)}</p>
    <ul>
      <li><strong>الحالة:</strong> ${STATUS_LABEL_AR[app.status]}</li>
      <li><strong>المجال:</strong> ${CATEGORY_LABEL_AR[app.category]}</li>
      <li><strong>المنصات:</strong> ${escapeHtml(app.platforms.map((platform) => PLATFORM_LABEL_AR[platform] ?? platform).join('، '))}</li>
      ${app.intendedAudience?.ar ? `<li><strong>الجمهور المستهدف:</strong> ${escapeHtml(app.intendedAudience.ar)}</li>` : ''}
    </ul>
    ${app.features?.ar?.length ? `<h2>أبرز المميزات</h2>${listHtml(app.features.ar)}` : ''}
    ${app.implementedCapabilities?.ar?.length ? `<h2>القدرات المنفذة</h2>${listHtml(app.implementedCapabilities.ar)}` : ''}
    ${app.plannedCapabilities?.ar?.length ? `<h2>قدرات مخطط لها</h2>${listHtml(app.plannedCapabilities.ar)}` : ''}
    ${app.downloadUrl ? `<p><a href="${escapeHtml(app.downloadUrl)}" rel="noopener">تحميل ${escapeHtml(app.name.ar)}</a></p>` : ''}
    <p><a href="/?page=download">مركز التحميل</a> · <a href="/?page=compare">مقارنة التطبيقات</a> · <a href="/">العودة إلى الرئيسية</a></p>
    <h2>تطبيقات أخرى من Family Apps</h2>
    <ul>${otherApps}</ul>
  </main>
  ${mainFooter()}`;
}

function webPageJsonLd(seo: PageSeo): Record<string, unknown> {
  return {
    '@type': 'WebPage',
    name: seo.title,
    description: seo.description,
    url: absoluteSiteUrl(seo.canonicalPath),
    inLanguage: 'ar',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: absoluteSiteUrl('/'),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: absoluteSiteUrl('/'),
    },
  };
}

function softwareAppJsonLd(app: ApplicationItem, seo: PageSeo): Record<string, unknown> {
  return {
    '@type': 'SoftwareApplication',
    name: app.slug === 'wird' ? 'WIRD | وِرد' : formatAppDisplayName(app),
    description: app.description.ar,
    url: absoluteSiteUrl(seo.canonicalPath),
    applicationCategory: SCHEMA_APP_CATEGORY[app.category],
    operatingSystem: app.platforms.map((platform) => PLATFORM_LABEL_AR[platform] ?? platform).join(', '),
    inLanguage: 'ar',
    ...(app.downloadUrl ? { downloadUrl: app.downloadUrl } : {}),
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: absoluteSiteUrl('/'),
    },
  };
}

function breadcrumbJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteSiteUrl(item.path),
    })),
  };
}

function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function setMetaTag(
  html: string,
  attribute: 'name' | 'property',
  key: string,
  content: string
): string {
  const pattern = new RegExp(
    `<meta\\s+(?:name|property)=["']${escapeRegExp(key)}["'][^>]*>`,
    'i'
  );
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, () => tag);
  }
  return html.replace(/<\/head>/i, () => `    ${tag}\n  </head>`);
}

function setCanonical(html: string, href: string): string {
  const pattern = /<link\s+rel=["']canonical["'][^>]*>/i;
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, () => tag);
  }
  return html.replace(/<\/head>/i, () => `    ${tag}\n  </head>`);
}

function buildPageHtml(
  baseHtml: string,
  seo: PageSeo,
  bodyHtml: string,
  jsonLd: Record<string, unknown>
): string {
  const canonicalUrl = absoluteSiteUrl(seo.canonicalPath);
  let html = baseHtml;

  html = html.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeHtml(seo.title)}</title>`
  );
  html = setMetaTag(html, 'name', 'description', seo.description);
  html = setMetaTag(html, 'name', 'robots', 'index, follow');
  html = setMetaTag(html, 'property', 'og:title', seo.title);
  html = setMetaTag(html, 'property', 'og:description', seo.description);
  html = setMetaTag(html, 'property', 'og:url', canonicalUrl);
  html = setMetaTag(html, 'property', 'og:type', seo.ogType);
  html = setMetaTag(html, 'name', 'twitter:title', seo.title);
  html = setMetaTag(html, 'name', 'twitter:description', seo.description);
  html = setCanonical(html, canonicalUrl);

  const headInjection = `    <style id="seo-prerender-style">${PRERENDER_STYLES}</style>
    <script type="application/ld+json" data-seo="page">${serializeJsonLd({
      '@context': 'https://schema.org',
      '@graph': jsonLd['@graph'],
    })}</script>
  </head>`;
  html = html.replace(/<\/head>/i, () => headInjection);

  const rootPattern = /<div id="root">\s*<\/div>/;
  if (!rootPattern.test(html)) {
    throw new Error('[seo-prerender] Could not find empty #root container in index.html');
  }
  html = html.replace(
    rootPattern,
    () => `<div id="root"><div class="seo-prerender" lang="ar" dir="rtl">${bodyHtml}</div></div>`
  );

  return html;
}

export function generatePrerenderPages(baseHtml: string): PrerenderPage[] {
  const pages: PrerenderPage[] = [];

  const homeSeo = getMainPageSeo('home', 'ar');
  pages.push({
    fileName: 'index.html',
    html: buildPageHtml(baseHtml, homeSeo, homeBody(), {
      '@graph': [webPageJsonLd(homeSeo)],
    }),
  });

  const mainPages: { key: MainPageKey; body: () => string }[] = [
    { key: 'about', body: aboutBody },
    { key: 'privacy', body: privacyBody },
    { key: 'terms', body: termsBody },
    { key: 'compare', body: compareBody },
    { key: 'download', body: downloadBody },
  ];

  for (const page of mainPages) {
    const seo = getMainPageSeo(page.key, 'ar');
    pages.push({
      fileName: `seo/${page.key}.html`,
      html: buildPageHtml(baseHtml, seo, page.body(), {
        '@graph': [
          webPageJsonLd(seo),
          breadcrumbJsonLd([
            { name: 'Family Apps', path: '/' },
            { name: MAIN_PAGE_META[page.key].titleAr, path: seo.canonicalPath },
          ]),
        ],
      }),
    });
  }

  for (const app of APPLICATIONS_CATALOG) {
    if (app.slug === 'wird') continue;
    const seo = getAppSeo(app, 'ar');
    pages.push({
      fileName: `seo/app-${app.slug}.html`,
      html: buildPageHtml(baseHtml, seo, appBody(app), {
        '@graph': [
          webPageJsonLd(seo),
          softwareAppJsonLd(app, seo),
          breadcrumbJsonLd([
            { name: 'Family Apps', path: '/' },
            { name: formatAppDisplayName(app), path: seo.canonicalPath },
          ]),
        ],
      }),
    });
  }

  const wirdApp = APPLICATIONS_CATALOG.find((app) => app.slug === 'wird');
  const wirdRoutes: Exclude<WirdSubRoute, 'not-found'>[] = [
    'home',
    'features',
    'screenshots',
    'rating',
    'reviews',
    'updates',
    'plus',
    'support',
    'download',
    'privacy',
  ];

  for (const route of wirdRoutes) {
    const seo = getWirdSeo(route, 'ar');
    const graph: Record<string, unknown>[] = [webPageJsonLd(seo)];
    if (wirdApp && (route === 'home' || route === 'download')) {
      graph.push(softwareAppJsonLd(wirdApp, seo));
    }
    graph.push(
      breadcrumbJsonLd([
        { name: 'Family Apps', path: '/' },
        ...(route === 'home'
          ? [{ name: 'وِرد (WIRD)', path: WIRD_ROUTES.home }]
          : [
              { name: 'وِرد (WIRD)', path: WIRD_ROUTES.home },
              { name: WIRD_SEO_META[route].titleAr, path: WIRD_ROUTES[route] },
            ]),
      ])
    );
    pages.push({
      fileName: route === 'home' ? 'seo/wird-home.html' : `seo/wird-${route}.html`,
      html: buildPageHtml(baseHtml, seo, wirdBody(route), { '@graph': graph }),
    });
  }

  return pages;
}
