import type { Language } from '../types/ecosystem';

export type FlagshipAppSlug =
  | 'flash'
  | 'my-stories'
  | 'modern-calculator'
  | 'motivation-dose';

export type FlagshipFeatureIconName =
  | 'layers'
  | 'shield'
  | 'sparkles'
  | 'smartphone'
  | 'folder'
  | 'calculator'
  | 'sun'
  | 'bookmark'
  | 'check'
  | 'image'
  | 'video'
  | 'clock'
  | 'sliders'
  | 'download';

export interface FlagshipFeatureCard {
  id: string;
  index: string;
  group: 'core' | 'workflow' | 'privacy';
  icon: FlagshipFeatureIconName;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  availabilityNoteAr?: string;
  availabilityNoteEn?: string;
}

export interface FlagshipScreenshotSlot {
  id: string;
  index: string;
  sectionAr: string;
  sectionEn: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
  recommendedSize: string;
  /** Populate with local path (e.g. '/apps/flash/shot-1.webp') or HTTPS URL once screenshots are uploaded */
  imageUrl: string | null;
}

export interface FlagshipFaqItem {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
}

export interface FlagshipReleaseNote {
  versionName: string;
  versionCode: number;
  publishedAt: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
  requirementsAr: string;
  requirementsEn: string;
}

export interface FlagshipAppProfile {
  slug: FlagshipAppSlug;
  heroBadgeAr: string;
  heroBadgeEn: string;
  heroHeadlineAr: string;
  heroHeadlineEn: string;
  overviewHeadingAr: string;
  overviewHeadingEn: string;
  overviewLeadAr: string;
  overviewLeadEn: string;
  pillars: Array<{
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
  }>;
  features: FlagshipFeatureCard[];
  screenshotSlots: FlagshipScreenshotSlot[];
  release: FlagshipReleaseNote;
  faqs: FlagshipFaqItem[];
  downloadHeadingAr: string;
  downloadHeadingEn: string;
  downloadSubtextAr: string;
  downloadSubtextEn: string;
}

export const FLAGSHIP_APP_SLUGS: ReadonlySet<string> = new Set<FlagshipAppSlug>([
  'flash',
  'my-stories',
  'modern-calculator',
  'motivation-dose',
]);

export function isFlagshipAppSlug(slug: string): slug is FlagshipAppSlug {
  return FLAGSHIP_APP_SLUGS.has(slug);
}

export const FLAGSHIP_APPS_DATA: Record<FlagshipAppSlug, FlagshipAppProfile> = {
  flash: {
    slug: 'flash',
    heroBadgeAr: 'الصفحة الرسمية لتطبيق فلاش — FLASH v1.0',
    heroBadgeEn: 'Official FLASH v1.0 Product Page',
    heroHeadlineAr: 'نظّف. جدّد. انطلق — تحكم دقيق في التخزين ورادار العتاد بلا تعقيد',
    heroHeadlineEn: 'Clean. Renew. Launch — Precise storage visibility, live radar & guided cache cleanup',
    overviewHeadingAr: 'فحص صادق للتخزين ومسار تنظيف تلقائي موجّه',
    overviewHeadingEn: 'Accurate storage overview and guided cache workflow',
    overviewLeadAr:
      'صُمّم تطبيق فلاش (FLASH) ليمنح مستخدم أندرويد تحكماً دقيقاً في مساحة جهازه عبر مقياس دائري حي يوضح الإجمالي والمستخدم والمتاح، مع رادار العتاد والذاكرة، و6 ويدجتات للشاشة الرئيسية، ومحرك تنظيف تلقائي يفتح إعدادات تخزين أندرويد الرسمية ويتحقق من مسح الذاكرة المؤقتة دون أي حيل وهمية.',
    overviewLeadEn:
      'FLASH pairs a real-time circular storage gauge and segmented breakdown with a live Hardware & Memory Radar, 6 desktop widgets, and a guided auto-clean route that opens official Android storage screens and verifies cache reduction transparently—zero gimmicks, zero cloud tracking.',
    pillars: [
      {
        titleAr: 'قياس فعلي ومباشر للتخزين',
        titleEn: 'Honest Storage Breakdown',
        descAr: 'يعرض المساحة المستخدمة والمتاحة وشريط التوزيع (المؤقتة، تطبيقاتك، النظام، المتاح) بدقة.',
        descEn: 'Displays used vs. available space and real distribution across cache, user apps, system, and free storage.',
      },
      {
        titleAr: 'رادار العتاد والذاكرة + ٦ ويدجتات',
        titleEn: 'Live Radar & 6 Widgets',
        descAr: 'يراقب نسبة الرام والبطارية والحرارة ومؤشر الصحة مع 6 ويدجتات فاخرة للشاشة الرئيسية.',
        descEn: 'Tracks RAM, battery, temperature, and overall health alongside 6 interactive desktop widgets.',
      },
      {
        titleAr: 'محرك التنظيف التلقائي الموجّه',
        titleEn: 'Guided Auto-Clean Route',
        descAr: 'يفتح صفحات التخزين الرسمية لأكبر التطبيقات ويتخطى تطبيقات 0 بايت تلقائياً دون حيل وهمية.',
        descEn: 'Guides through official Android storage pages, auto-skipping 0-byte packages cleanly on-device.',
      },
    ],
    features: [
      {
        id: 'flash-f1',
        index: '01',
        group: 'core',
        icon: 'layers',
        titleAr: 'نظرة عامة على التخزين بالمقياس الدائري',
        titleEn: 'Circular Storage Dial & Breakdown Bar',
        summaryAr:
          'واجهة رئيسية واضحة بمؤشر دائري مضيء يعرض نسبة الاستخدام، الإجمالي، المستخدم، والمتاح مع شريط التوزيع الفعلي.',
        summaryEn:
          'Glowing circular storage gauge tracking total, used, and free capacity with segmented category bars.',
      },
      {
        id: 'flash-f2',
        index: '02',
        group: 'core',
        icon: 'sparkles',
        titleAr: 'رادار العتاد والذاكرة الحي و٦ ويدجتات',
        titleEn: 'Hardware & Memory Radar + 6 Widgets',
        summaryAr:
          'متابعة مباشرة للرام والبطارية ودرجة الحرارة (°C) مع مجموعة ويدجتات الدائرة الكمية، المكنسة السريعة، ورادار الحرارة.',
        summaryEn:
          'Live RAM %, battery %, and thermal C° readout accompanied by Quantum Circle, Quick Sweep, and Thermal Radar widgets.',
      },
      {
        id: 'flash-f3',
        index: '03',
        group: 'workflow',
        icon: 'folder',
        titleAr: 'تبويب التطبيقات والفرز الاحترافي',
        titleEn: 'Apps Explorer & Top 5 Quick Selector',
        summaryAr:
          'بحث باسم التطبيق أو الحزمة مع تبويبات الكل والمستخدم والنظام وزر «تحديد أكبر 5» وفحص عميق لكل حزمة.',
        summaryEn:
          'Filter User vs. System apps cleanly, search by package, one-tap Select Top 5, and trigger deep storage inspection.',
      },
      {
        id: 'flash-f4',
        index: '04',
        group: 'workflow',
        icon: 'sliders',
        titleAr: 'محرك التنظيف التلقائي الموجّه',
        titleEn: 'Guided Auto-Clean Route & 0-Byte Skip',
        summaryAr:
          'يختار أكبر التطبيقات ويفتح صفحات التخزين الرسمية خلال ثانيتين وينتقل تلقائياً للتطبيق التالي فور مسح الذاكرة المؤقتة.',
        summaryEn:
          'Opens official Android cache settings sequentially, skipping 0-byte packages and clearing selection after completion.',
      },
      {
        id: 'flash-f5',
        index: '05',
        group: 'core',
        icon: 'smartphone',
        titleAr: 'سمات مخصصة وبصمات لونية فاخرة',
        titleEn: 'Custom Themes, Accents & Motion FX',
        summaryAr:
          'اختيار المظهر (النظام/فاتح/داكن)، بصمة اللون (الأزرق الكهربائي أو الزمردي النابض)، والتحكم بالأنيميشن السينمائي واللغة.',
        summaryEn:
          'Switch System/Light/Dark appearance, Electric Blue or Vibrant Emerald accent palettes, motion intensity, and AR/EN locale.',
      },
      {
        id: 'flash-f6',
        index: '06',
        group: 'privacy',
        icon: 'shield',
        titleAr: 'هندسة صادقة وخصوصية محلية 100%',
        titleEn: '100% On-Device Inspection & Transparency',
        summaryAr:
          'فحص كامل داخل الهاتف عبر أذونات أندرويد القياسية دون إعلانات أو ادعاءات وهمية لتسريع المعالج أو رفع أي قوائم تطبيقات.',
        summaryEn:
          'Runs exclusively via standard Android storage APIs locally with zero fake CPU booster hype and zero external uploads.',
      },
    ],
    screenshotSlots: [
      {
        id: 'flash-shot-1',
        index: '01',
        sectionAr: 'نظرة التخزين',
        sectionEn: 'Storage Dial',
        titleAr: 'الرئيسية — المقياس الدائري الحي للتخزين',
        titleEn: 'Home Screen — Live Storage Overview Dial',
        captionAr:
          'واجهة FLASH الرئيسية التي تعرض المساحة المستخدمة والمتاحة (GB) والإجمالي بتصميم الأزرق الكهربائي ومبدّل اللغة الفوري.',
        captionEn:
          'FLASH home hub showcasing the circular storage gauge, total vs. used vs. free GB metrics, and instant AR/EN switch.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_3bd5c682.jpg',
      },
      {
        id: 'flash-shot-2',
        index: '02',
        sectionAr: 'الرادار والويدجت',
        sectionEn: 'Radar & Widgets',
        titleAr: 'توزيع التخزين، رادار العتاد، و٦ ويدجتات فاخرة',
        titleEn: 'Storage Breakdown, Hardware Radar & 6 Widgets',
        captionAr:
          'توزيع مساحة التخزين الفعلي (المؤقتة وتطبيقاتك والنظام والمتاح) مع بطاقة رادار الرام والبطارية والحرارة ومدخل 6 ويدجتات للشاشة.',
        captionEn:
          'Segmented memory distribution bar alongside the Live RAM/Battery/Thermal radar card and 6 Home Screen widgets gallery.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_695f4238.jpg',
      },
      {
        id: 'flash-shot-3',
        index: '03',
        sectionAr: 'أكبر المستهلكين',
        sectionEn: 'Top Consumers',
        titleAr: 'إحصائيات سريعة وأكبر التطبيقات استهلاكاً',
        titleEn: 'Quick Stats & Largest App Consumers',
        captionAr:
          'ملخص عدد التطبيقات والمستبعدة والمساحة الحرة مع قائمة مرتبة بأكثر التطبيقات استهلاكاً للحجم وإمكانية الفحص الفوري.',
        captionEn:
          'Summary counters for scanned apps, exclusions, and free storage with size-ranked consumer cards and instant Inspect buttons.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_b9a36a0e.jpg',
      },
      {
        id: 'flash-shot-4',
        index: '04',
        sectionAr: 'قائمة التطبيقات',
        sectionEn: 'Apps Explorer',
        titleAr: 'تبويب التطبيقات: المستخدم والنظام وتحديد أكبر 5',
        titleEn: 'Apps Explorer: Search, User/System Tabs & Top 5',
        captionAr:
          'بحث بالاسم أو الحزمة مع فرز الكل والمستخدم والنظام وزر تحديد أكبر 5 والفحص العميق واختصار إعدادات تخزين أندرويد.',
        captionEn:
          'Filterable apps directory with search, User/System segregation, Select Top 5 preset, Deep Scan, and Android storage settings deep links.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_29dc8857.jpg',
      },
      {
        id: 'flash-shot-5',
        index: '05',
        sectionAr: 'شاشة الإقلاع',
        sectionEn: 'Splash Engine',
        titleAr: 'شاشة البداية وإطلاق محرك FLASH',
        titleEn: 'Splash Screen & Engine Initialization',
        captionAr:
          'الهوية البصرية السداسية بالأزرق الكهربائي وشعار «نظّف. جدّد. انطلق.» أثناء تجهيز محرك فلاش.',
        captionEn:
          'Minimalist geometric hexagonal splash screen reading “Clean. Renew. Launch.” for the Family Apps release.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_37af1b2f.jpg',
      },
      {
        id: 'flash-shot-6',
        index: '06',
        sectionAr: 'السمة والألوان',
        sectionEn: 'Themes & FX',
        titleAr: 'الإعدادات: بصمة اللون والمظهر والأنيميشن السينمائي',
        titleEn: 'Settings: Appearance, Accents & Heavy Motion FX',
        captionAr:
          'تخصيص الوضع (النظام/فاتح/داكن)، الاختيار بين الأزرق الكهربائي والزمردي النابض، وتفعيل شبكة الجزيئات وحلقات الكنس.',
        captionEn:
          'Switch System/Light/Dark themes, toggle Electric Blue vs. Vibrant Emerald color accents, and control particle animations.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_59de72a3.jpg',
      },
      {
        id: 'flash-shot-7',
        index: '07',
        sectionAr: 'مسار التنظيف',
        sectionEn: 'Scan Behavior',
        titleAr: 'اللغة، الفحص التلقائي، وتخطي تطبيقات 0 بايت',
        titleEn: 'Language, Auto-Scan & 0-Byte Skip Controls',
        captionAr:
          'تبديل اللغة بين النظام والإنجليزية والعربية مع ضبط التشغيل التلقائي لمسار التنظيف وتخطي التطبيقات ذات الذاكرة المؤقتة الصفرية.',
        captionEn:
          'Bilingual locale switching paired with granular switches for startup auto-scan, guided cleanup route, and 0-byte package skipping.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_6efc7722.jpg',
      },
      {
        id: 'flash-shot-8',
        index: '08',
        sectionAr: 'سجل الإصدار',
        sectionEn: 'Changelog',
        titleAr: 'التحديثات وسجل التغييرات — الإصدار الرسمي v1.0',
        titleEn: 'Updates & Changelog — Official Release v1.0',
        captionAr:
          'بطاقة معلومات الحزمة الفعلية (الإصدار 1.0، رمز البناء 1، مستهدف أندرويد API 36) وشرح محرك التنظيف التلقائي الموجّه.',
        captionEn:
          'Verified package build panel (Version 1.0, Build 1, Target Android API 36) detailing the Guided Auto-Clean Engine.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_241b5089.jpg',
      },
      {
        id: 'flash-shot-9',
        index: '09',
        sectionAr: 'عن التطبيق',
        sectionEn: 'About & Rights',
        titleAr: 'عن التطبيق وحقوق المطوّر ومنظومة Family Apps',
        titleEn: 'About FLASH, Developer & Family Apps Rights',
        captionAr:
          'بيان الشفافية والملكية الفكرية للمطوّر محمد السر (Mohammed Elsir) والتزام منظومة Family Apps بالخصوصية وأذونات أندرويد القياسية.',
        captionEn:
          'Intellectual property notice for Mohammed Elsir and Family Apps commitment to clean, permission-respecting Android tools.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______FLASH_00479276.jpg',
      },
    ],
    release: {
      versionName: '1.0',
      versionCode: 1,
      publishedAt: '2026-12-29',
      titleAr: 'الإصدار الرسمي المستقر لتطبيق فلاش — FLASH v1.0 (بناء 1)',
      titleEn: 'FLASH Official Stable Release v1.0 (Build 1)',
      summaryAr:
        'انطلاق النسخة الرسمية الأولى من فلاش على أندرويد (مستهدف API 36) مع محرك التنظيف التلقائي الموجّه، رادار العتاد الحي، و6 ويدجتات للشاشة الرئيسية.',
      summaryEn:
        'Official Android API 36 release featuring the Guided Auto-Clean Engine, Live Hardware & Memory Radar, and 6 interactive desktop widgets.',
      highlightsAr: [
        'محرك التنظيف التلقائي الموجّه لفتح صفحات التخزين الرسمية خلال ثانيتين والانتقال التلقائي',
        'نظرة عامة دائرية للتخزين ورادار الرام والبطارية والحرارة مع 6 ويدجتات فاخرة',
        'سمتا الأزرق الكهربائي والزمردي النابض ودعم كامل للعربية والإنجليزية',
      ],
      highlightsEn: [
        'Guided Auto-Clean Engine opens official Android cache screens sequentially',
        'Circular storage dial + Live RAM/Battery/Thermal radar with 6 home widgets',
        'Electric Blue & Vibrant Emerald accents with full AR/EN parity',
      ],
      requirementsAr: 'أندرويد 8.0 فأحدث (مستوى API 36) · إذن الوصول للاستخدام لفحص التخزين محلياً فقط',
      requirementsEn: 'Android 8.0+ (Target API 36) · Local usage access strictly for on-device storage telemetry',
    },
    faqs: [
      {
        id: 'flash-q1',
        questionAr: 'كيف يعمل محرك التنظيف التلقائي الموجّه في تطبيق فلاش؟',
        questionEn: 'How does the Guided Auto-Clean Engine work in FLASH?',
        answerAr:
          'يختار المحرك التطبيقات المحددة أو الأكبر حجماً ويفتح لك صفحة التخزين الرسمية في إعدادات أندرويد خلال ثانيتين لمسح الذاكرة المؤقتة بأمان، ثم ينتقل تلقائياً للتطبيق التالي فور التحقق مع تخطي تطبيقات 0 بايت.',
        answerEn:
          'It opens official Android app storage pages for selected packages sequentially, verifies cache reduction cleanly, auto-advances to the next app, and skips 0-byte packages automatically.',
      },
      {
        id: 'flash-q2',
        questionAr: 'هل يرفع فلاش قائمة تطبيقاتي أو ملفاتي إلى الإنترنت؟',
        questionEn: 'Are my installed apps or storage stats uploaded anywhere?',
        answerAr:
          'لا إطلاقاً، جميع قراءات التخزين والذاكرة ومعلومات التطبيقات تتم محلياً بالكامل داخل جهازك عبر أذونات أندرويد القياسية فقط دون أي إعلانات أو تتبع.',
        answerEn:
          'Never. Every scan, radar metric, and storage inspection runs 100% locally on your Android device via standard permissions—with zero ads or cloud uploads.',
      },
      {
        id: 'flash-q3',
        questionAr: 'هل توجد خيارات تخصيص للواجهة والويدجتات؟',
        questionEn: 'Can I customize the theme and home screen widgets?',
        answerAr:
          'نعم، يمكنك التبديل بين المظهر الداكن والفاتح، والاختيار بين بصمة الأزرق الكهربائي والزمردي النابض، وتفعيل الأنيميشن السينمائي، بالإضافة إلى 6 ويدجتات للشاشة الرئيسية.',
        answerEn:
          'Yes—you can choose Dark, Light, or System themes, swap Electric Blue and Vibrant Emerald accents, toggle particle motion FX, and add 6 dedicated widgets to your home screen.',
      },
    ],
    downloadHeadingAr: 'تحميل وتثبيت تطبيق فلاش (FLASH v1.0) الرسمي',
    downloadHeadingEn: 'Download and Install Official FLASH v1.0 APK',
    downloadSubtextAr:
      'احصل على الحزمة الرسمية المستقرة لنظام أندرويد (بناء 1 · API 36) عبر بوابة التحميل الآمنة لمنظومة تطبيقات العائلة.',
    downloadSubtextEn:
      'Get the official stable Android release (Build 1 · API 36) through the Family Apps verified download portal.',
  },

  'my-stories': {
    slug: 'my-stories',
    heroBadgeAr: 'الصفحة الرسمية لتطبيق قصصي — My Stories V1.1',
    heroBadgeEn: 'Official My Stories V1.1 Product Page',
    heroHeadlineAr: 'حفظ وتنظيم حالات واتساب وواتساب للأعمال محلياً بواجهة تدعم OLED الأسود النقي',
    heroHeadlineEn: 'Save WhatsApp & WhatsApp Business statuses locally with Pure Black OLED mode',
    overviewHeadingAr: 'أداة ذكية وخفيفة لحفظ الحالات دون خوادم سحابية',
    overviewHeadingEn: 'Smart, lightweight local status archiving without cloud servers',
    overviewLeadAr:
      'يساعدك تطبيق My Stories على ربط مجلدات واتساب وواتساب للأعمال محلياً، واستعراض حالات الصور والفيديو وحفظها مباشرة في مسارات Pictures/My Stories وMovies/My Stories مع عداد المحفوظات والحجم الإجمالي ودعم الوضع الفاتح والوضع الداكن OLED.',
    overviewLeadEn:
      'My Stories links directly to WhatsApp and WhatsApp Business status folders on-device, tracks saved photos, videos, and storage footprint cleanly, supports Light and Pure Black OLED Dark modes with Arabic/English switching, and stores everything locally in Pictures/My Stories & Movies/My Stories.',
    pillars: [
      {
        titleAr: 'دعم واتساب والأعمال معاً',
        titleEn: 'Dual Source Switcher',
        descAr: 'اختيار مجلد واتساب العادي وواتساب للأعمال مباشرة في الشاشة الرئيسية.',
        descEn: 'Link both standard WhatsApp and WhatsApp Business folders right on the home screen.',
      },
      {
        titleAr: 'لوحة المحفوظات والإحصاءات',
        titleEn: 'Archive & Counters',
        descAr: 'متابعة عدد الصور والفيديوهات والحجم الإجمالي مع تبويبات فرز سريعة.',
        descEn: 'View total saved photos, videos, storage footprint, and instant category tabs.',
      },
      {
        titleAr: 'ثنائي اللغة ونمط OLED النقي',
        titleEn: 'OLED Dark & Bilingual',
        descAr: 'الوضع الفاتح والوضع الداكن OLED (أسود نقي) والتبديل الفوري بين العربية والإنجليزية.',
        descEn: 'Switch smoothly between Light, Pure Black OLED Dark, System theme, Arabic, and English.',
      },
    ],
    features: [
      {
        id: 'ms-f1',
        index: '01',
        group: 'workflow',
        icon: 'folder',
        titleAr: 'ربط مباشر لمجلدات واتساب والأعمال',
        titleEn: 'WhatsApp & Business Folder Linking',
        summaryAr:
          'بطاقتان واضحتان لاختيار مجلدات واتساب وواتساب للأعمال مع إدارة حالة الصلاحية والربط الفوري.',
        summaryEn:
          'Dedicated source cards for linking both WhatsApp and WhatsApp Business media directories cleanly.',
      },
      {
        id: 'ms-f2',
        index: '02',
        group: 'core',
        icon: 'image',
        titleAr: 'مكتبة المحفوظات مع عداد الحجم والنوع',
        titleEn: 'Saved Library with Live Counters',
        summaryAr:
          'عرض إجمالي عدد الصور والفيديوهات والحجم المحفوظ مع فلاتر الكل والصور والفيديوهات.',
        summaryEn:
          'Displays exact counts of archived photos and videos plus total MB/KB size and quick filter pills.',
      },
      {
        id: 'ms-f3',
        index: '03',
        group: 'core',
        icon: 'sun',
        titleAr: 'الوضع الداكن OLED (أسود نقي) والفاتح',
        titleEn: 'Pure Black OLED Dark & Light Themes',
        summaryAr:
          'خيارات مظهر تشمل الوضع الفاتح، الوضع الداكن OLED أسود نقي لتوفير البطارية، أو اتباع إعداد الجهاز.',
        summaryEn:
          'Pick between Light Mode, Pure Black OLED Dark Mode for battery efficiency, or Follow System.',
      },
      {
        id: 'ms-f4',
        index: '04',
        group: 'workflow',
        icon: 'download',
        titleAr: 'مسارات حفظ منظمة في المعرض',
        titleEn: 'Dedicated Gallery Save Paths',
        summaryAr:
          'تُحفظ الصور تلقائياً في Pictures/My Stories والفيديوهات في Movies/My Stories مع إشعار نجاح الحفظ.',
        summaryEn:
          'Saves images directly to Pictures/My Stories and videos to Movies/My Stories with optional save confirmations.',
      },
      {
        id: 'ms-f5',
        index: '05',
        group: 'privacy',
        icon: 'shield',
        titleAr: 'دون إعلانات أو خوادم سحابية',
        titleEn: 'Zero Ads · Zero Cloud Servers',
        summaryAr:
          'يعمل التطبيق 100% محلياً داخل جهازك دون تسجيل دخول لحسابك أو رفع ملفات لأي خادم خارجي.',
        summaryEn:
          'No login requested and zero external uploads—every status file stays strictly on your Android device.',
      },
      {
        id: 'ms-f6',
        index: '06',
        group: 'privacy',
        icon: 'sliders',
        titleAr: 'تأكيد الحذف ودعم العربية والإنجليزية',
        titleEn: 'Delete Confirmation & Dual Language',
        summaryAr:
          'حماية إضافية بطلب تأكيد قبل حذف أي ملف محفوظ، مع دعم أصيل لواجهتي العربية وEnglish.',
        summaryEn:
          'Optional confirmation prompt before removing archived files, plus native Arabic and English UI.',
      },
    ],
    screenshotSlots: [
      {
        id: 'ms-shot-1',
        index: '01',
        sectionAr: 'الرئيسية والمصادر',
        sectionEn: 'Home & Sources',
        titleAr: 'الشاشة الرئيسية وربط واتساب والأعمال',
        titleEn: 'Home Screen & Dual Source Selector',
        captionAr:
          'الشاشة الرئيسية لتطبيق My Stories بنمط OLED الداكن، تظهر بطاقتي واتساب وواتساب للأعمال مع بوابة منح صلاحية الوصول لمجلد Media.',
        captionEn:
          'Home view in OLED Dark mode featuring WhatsApp & WhatsApp Business folder linking and Media permission gateway.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______My_Stories_38def981.jpg',
      },
      {
        id: 'ms-shot-2',
        index: '02',
        sectionAr: 'المحفوظات',
        sectionEn: 'Saved Archive',
        titleAr: 'تبويب المحفوظات وإحصائيات الصور والفيديو',
        titleEn: 'Saved Archive & Media Counters',
        captionAr:
          'لوحة المحفوظات المحلية التي تعرض عدد الصور والفيديوهات والحجم الإجمالي مع أزرار الفرز السريع بين الكل والصور والفيديوهات.',
        captionEn:
          'Archive library showing saved photo count, video count, total KB/MB size, and quick All/Photos/Videos filters.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______My_Stories_24d09c66.jpg',
      },
      {
        id: 'ms-shot-3',
        index: '03',
        sectionAr: 'المظهر واللغة',
        sectionEn: 'Theme & Language',
        titleAr: 'الإعدادات: الوضع الداكن OLED واللغات',
        titleEn: 'Settings: OLED Black Theme & Bilingual UI',
        captionAr:
          'شاشة الإعدادات لاختيار الوضع الفاتح أو الداكن OLED الأسود النقي أو اتباع الجهاز، والتبديل بين العربية والإنجليزية وإدارة أذونات المصادر.',
        captionEn:
          'Customize between Light, Pure Black OLED Dark, and System themes alongside Arabic/English switching and folder permissions.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______My_Stories_def73881.jpg',
      },
      {
        id: 'ms-shot-4',
        index: '04',
        sectionAr: 'مسار الحفظ وحول التطبيق',
        sectionEn: 'Save Paths & About',
        titleAr: 'مسارات الحفظ المحلية وبطاقة منظومة Family Apps',
        titleEn: 'Save Directories & About My Stories V1.1',
        captionAr:
          'تحديد موقع الحفظ في Pictures/My Stories وMovies/My Stories وخيارات تأكيد الحذف وإشعار نجاح الحفظ مع معلومات الإصدار V1.1.',
        captionEn:
          'Shows Pictures/My Stories & Movies/My Stories storage directories, safety toggles, and About My Stories V1.1 card.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_______My_Stories_93ba7a96.jpg',
      },
    ],
    release: {
      versionName: '1.1',
      versionCode: 110,
      publishedAt: '2026-12',
      titleAr: 'الإصدار الرسمي V1.1 لتطبيق قصصي — My Stories',
      titleEn: 'My Stories Official Release V1.1',
      summaryAr:
        'تطوير تجربة الربط المحلي بمجلدات واتساب وواتساب للأعمال مع إضافة الوضع الداكن OLED الأسود النقي ودعم العربية والإنجليزية بالكامل.',
      summaryEn:
        'Refined local WhatsApp & Business status linking featuring Pure Black OLED Dark mode and full Arabic/English localization.',
      highlightsAr: [
        'دعم الوضع الداكن OLED (أسود نقي) والوضع الفاتح واتباع إعداد الجهاز',
        'حفظ مباشر ومنظم في مجلدات Pictures/My Stories وMovies/My Stories',
        'تشغيل محلي خالٍ تماماً من الإعلانات والخوادم السحابية (Mohammed Elsir — 2026)',
      ],
      highlightsEn: [
        'Pure Black OLED Dark theme, Light theme, and System follow',
        'Direct organized storage inside Pictures/My Stories and Movies/My Stories',
        'Zero ads and zero cloud servers—100% local processing (Mohammed Elsir — 2026)',
      ],
      requirementsAr: 'أندرويد 8.0 فأحدث · إذن الوصول للملفات والوسائط ومجلد Media محلياً فقط',
      requirementsEn: 'Android 8.0+ · Local folder and Media gallery permission only',
    },
    faqs: [
      {
        id: 'ms-q1',
        questionAr: 'لماذا لا تظهر بعض الحالات داخل تطبيق My Stories؟',
        questionEn: 'Why are some statuses not showing inside My Stories?',
        answerAr:
          'لكي تظهر الحالة محلياً، يجب فتحها ومشاهدتها أولاً داخل تطبيق واتساب أو واتساب للأعمال، وبعدها تظهر فوراً داخل التطبيق جاهزة للمعاينة والحفظ.',
        answerEn:
          'Statuses become accessible locally once viewed first inside WhatsApp or WhatsApp Business, after which they appear cleanly inside My Stories.',
      },
      {
        id: 'ms-q2',
        questionAr: 'أين تُحفظ الصور والفيديوهات بعد الضغط على حفظ؟',
        questionEn: 'Where are saved photos and videos stored?',
        answerAr:
          'تُحفظ الصور في المسار Pictures/My Stories وتُحفظ مقاطع الفيديو في المسار Movies/My Stories وتظهر جميعها في تبويب «المحفوظات».',
        answerEn:
          'Photos save directly under Pictures/My Stories and videos under Movies/My Stories, organized inside the Saved Archive tab.',
      },
      {
        id: 'ms-q3',
        questionAr: 'هل يعمل مع واتساب للأعمال وهل يحتوي على إعلانات؟',
        questionEn: 'Does it work with WhatsApp Business and is it ad-free?',
        answerAr:
          'نعم، يدعم واتساب العادي وواتساب للأعمال معاً في واجهة واحدة، وهو أحد تطبيقات منظومة Family Apps الخالية تماماً من الإعلانات.',
        answerEn:
          'Yes, both WhatsApp Messenger and WhatsApp Business are supported directly, with zero ads or cloud tracking.',
      },
    ],
    downloadHeadingAr: 'تحميل وتثبيت تطبيق قصصي (My Stories V1.1) الرسمي',
    downloadHeadingEn: 'Download and Install Official My Stories V1.1 APK',
    downloadSubtextAr:
      'الحزمة الرسمية بصيغة APK متاحة الآن للتنزيل المباشر والمجاني لأجهزة أندرويد.',
    downloadSubtextEn:
      'The official signed Android APK release is ready for immediate free download.',
  },

  'modern-calculator': {
    slug: 'modern-calculator',
    heroBadgeAr: 'الصفحة الرسمية لتطبيق آلة حاسبة حديثة — الإصدار 1.0.0',
    heroBadgeEn: 'Official Modern Calculator 1.0.0 Product Page',
    heroHeadlineAr: 'أكثر من ١٢ أداة علمية وهندسية ومالية وبرمجية في آلة حاسبة حديثة بلا إعلانات',
    heroHeadlineEn: '12+ scientific, graphing, matrix, programmer & financial calculators in one ad-free app',
    overviewHeadingAr: 'حاسبة يومية بسيطة وقوة علمية متكاملة في تطبيق واحد',
    overviewHeadingEn: 'Everyday clarity paired with 12+ advanced computational suites',
    overviewLeadAr:
      'صُمّم تطبيق «آلة حاسبة حديثة — Modern Calculator» ليجيب عن سؤال: لماذا تبدو الحاسبات إما تقليدية محدودة أو محشوة بالإعلانات؟ هنا تجد واجهة يومية مريحة وبجوارها منظومة كاملة تضم الآلة العلمية، الرسم البياني، المعادلات والمصفوفات، الكسور، المبرمجين، الإنترنت والباقة، الهندسة، المالية، الطب، والإحصاء — آمنة 100% ودون إنترنت.',
    overviewLeadEn:
      'Born inside Family Apps to combine clean daily ease with advanced capability, Modern Calculator unifies an ergonomic arithmetic screen with 12+ specialized suites: Scientific Math, Function Graphing, Equations & Matrices, Step-by-Step Fractions, Programmer HEX/DEC/BIN, Internet & Bandwidth Tracker, 2D/3D Geometry, Financial Math, BMI/Medical, and Statistics/Physics—100% offline with zero ads.',
    pillars: [
      {
        titleAr: '12+ أداة علمية متخصصة',
        titleEn: '12+ Specialized Suites',
        descAr: 'من الرسم البياني والمصفوفات وحاسبة المبرمجين إلى المالية وBMI وحاسبة الباقة.',
        descEn: 'Scientific, graphing, matrices, programmer BIN/DEC/HEX, finance, geometry, and BMI.',
      },
      {
        titleAr: 'تجربة واضحة بلا إعلانات',
        titleEn: 'Clean & Distraction-Free',
        descAr: 'أزرار مريحة متناسقة وسجل للعمليات والوضع الليلي لراحة العين دون أي نوافذ مزعجة.',
        descEn: 'Smooth responsive keypad, history drawer, and night mode with zero popups or banners.',
      },
      {
        titleAr: 'آمن 100% دون اتصال',
        titleEn: '100% Offline & Private',
        descAr: 'يعمل بالكامل بدون إنترنت وخالٍ تماماً من التتبع لضمان سلامة أفراد الأسرة.',
        descEn: 'Operates strictly offline with zero telemetry, ads, or network tracking.',
      },
    ],
    features: [
      {
        id: 'mc-f1',
        index: '01',
        group: 'core',
        icon: 'calculator',
        titleAr: 'الآلة العلمية والرسم البياني والمصفوفات',
        titleEn: 'Scientific, Graphing & Matrix Solver',
        summaryAr:
          'دوال مثلثية ولوغاريتمات وأسس، رسم الدوال الرياضية وتتبع المنحنيات، وحل التربيعية والمحددات والمتجهات والكسور بالخطوات.',
        summaryEn:
          'Trigonometry, logarithms, interactive curve graphing, quadratic & matrix solvers, plus step-by-step fraction simplification.',
      },
      {
        id: 'mc-f2',
        index: '02',
        group: 'core',
        icon: 'sliders',
        titleAr: 'حاسبة المبرمجين والإنترنت وتحويل الوحدات',
        titleEn: 'Programmer, Internet & Unit Suite',
        summaryAr:
          'تحويل HEX وDEC وBIN ومصفوفة البتات وبوابات منطقية، مع متابعة الباقة ووقت التحميل الفعلي وتحويل الحرارة والطول والكتلة والضغط.',
        summaryEn:
          'Real-time HEX/DEC/BIN bit matrix & logic gates, bandwidth/download estimator, temperature, and physical unit conversions.',
      },
      {
        id: 'mc-f3',
        index: '03',
        group: 'workflow',
        icon: 'layers',
        titleAr: 'الحاسبة المالية والهندسة والطب والفيزياء',
        titleEn: 'Finance, 2D/3D Geometry, Health & Physics',
        summaryAr:
          'حساب الخصومات والضريبة والأقساط والفاتورة، مساحة وحجم الأشكال 2D/3D، العمر وفرق التوقيت، مؤشر كتلة الجسم BMI، والانحراف المعياري.',
        summaryEn:
          'Discounts/VAT/loans, 2D/3D areas & volumes, date & exact age calculations, BMI/dilutions, statistics, and physics laws.',
      },
      {
        id: 'mc-f4',
        index: '04',
        group: 'workflow',
        icon: 'smartphone',
        titleAr: 'وصول سريع وسجل عمليات ووضع ليلي',
        titleEn: 'Quick Strip, History & Dark Mode',
        summaryAr:
          'شريط أدوات سفلي ذكي للقفز مباشرة من الحاسبة الأساسية إلى الكيمياء والرسم والإنترنت والوحدات أو شبكة جميع الأدوات القابلة للبحث.',
        summaryEn:
          'Bottom quick-launch strip from main arithmetic straight to graphing, internet, converters, or the searchable tools hub.',
      },
      {
        id: 'mc-f5',
        index: '05',
        group: 'privacy',
        icon: 'shield',
        titleAr: 'تطبيق آمن 100% دون اتصال بالإنترنت',
        titleEn: '100% Safe, Offline & Ad-Free',
        summaryAr:
          'خالٍ تماماً من الإعلانات والتتبع، ويعمل بكامل أدواته العلمية والهندسية دون الحاجة لأي اتصال بالشبكة.',
        summaryEn:
          'Runs 100% offline with complete family privacy—no ad SDKs, no network tracking, no interruptions.',
      },
      {
        id: 'mc-f6',
        index: '06',
        group: 'core',
        icon: 'check',
        titleAr: 'تجربة يومية متقنة بإصدار 1.0.0',
        titleEn: 'Ergonomic Daily Launch v1.0.0',
        summaryAr:
          'لوحة أرقام واضحة بألوان مريحة للعين وفواصل مئوية سريعة بلمسة واحدة في أي وقت.',
        summaryEn:
          'Soft high-legibility keypad built for instantaneous opening at school, home, or desk.',
      },
    ],
    screenshotSlots: [
      {
        id: 'mc-shot-1',
        index: '01',
        sectionAr: 'الحاسبة الأساسية',
        sectionEn: 'Main Keypad',
        titleAr: 'الشاشة الرئيسية ولوحة الأرقام العصرية',
        titleEn: 'Main Calculator & Quick Tool Strip',
        captionAr:
          'الواجهة اليومية النظيفة مع سجل العمليات في الأعلى، التبديل للوضع الليلي، وشريط الاختصارات السريع لبقية الحاسبات.',
        captionEn:
          'Clean ergonomic daily keypad with top history & theme toggle plus instant bottom tool shortcuts.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-__________4767a39f.jpg',
      },
      {
        id: 'mc-shot-2',
        index: '02',
        sectionAr: 'الأدوات العلمية (١)',
        sectionEn: 'Scientific Tools Grid',
        titleAr: 'شاشة جميع الأدوات: العلمية، الرسم، المصفوفات والإنترنت',
        titleEn: 'All Tools (1): Scientific, Graphing, Matrices & Internet',
        captionAr:
          'دليل «جميع الأدوات» المزود بشريط بحث ويضم الآلة العلمية، الرسم البياني، المعادلات والمصفوفات، الكسور، الحرارة، الوحدات، المبرمجين وحاسبة الإنترنت.',
        captionEn:
          'Searchable Tools Hub Part 1: Scientific Math, Curve Graphing, Matrices, Fractions, Temperature, Units & Bandwidth.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-__________a005cce3.jpg',
      },
      {
        id: 'mc-shot-3',
        index: '03',
        sectionAr: 'الأدوات المتخصصة (٢)',
        sectionEn: 'Specialty Tools Grid',
        titleAr: 'حاسبة المبرمجين، الهندسة 2D/3D، المالية، الطب والإحصاء',
        titleEn: 'All Tools (2): Programmer, Geometry, Finance, Medical & Physics',
        captionAr:
          'تكملة قائمة الأدوات: حاسبة المبرمجين HEX/DEC/BIN، الأشكال الهندسية، التاريخ والعمر، الحاسبة المالية والضرائب، الطب والعلوم، والإحصاء والفيزياء.',
        captionEn:
          'Tools Hub Part 2: Programmer BIN/DEC/HEX, 2D/3D Geometry, Age/Time, Financial VAT/Loans, Medical BMI & Physics.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-__________8ef75c7e.jpg',
      },
      {
        id: 'mc-shot-4',
        index: '04',
        sectionAr: 'عن التطبيق',
        sectionEn: 'About & Author',
        titleAr: 'رسالة مطوّر التطبيق — Mohammed Elsir (الإصدار 1.0.0)',
        titleEn: 'About Modern Calculator & Developer Message',
        captionAr:
          'صفحة «عن التطبيق» التي تستعرض شعار التطبيق المضيء ونسخته الرسمية 1.0.0 مع رسالة مطوّر منظومة Family Apps حول فلسفة البناء.',
        captionEn:
          'About page featuring the glowing indigo emblem, v1.0.0 badge, and founder note from Mohammed Elsir.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-__________339badd2.jpg',
      },
      {
        id: 'mc-shot-5',
        index: '05',
        sectionAr: 'القدرات والخصوصية',
        sectionEn: 'Capabilities & Privacy',
        titleAr: 'ملخص القدرات الشاملة ووعد العمل دون اتصال أو إعلانات',
        titleEn: 'Full Capabilities & 100% Offline Privacy Promise',
        captionAr:
          'ملخص القدرات الشاملة للتطبيق مع تأكيد منظومة Family Apps: تطبيق آمن 100% يعمل بالكامل دون اتصال بالإنترنت، خالٍ من الإعلانات والتتبع.',
        captionEn:
          'Summary of all computational suites paired with the 100% offline, zero-ads, zero-tracking privacy commitment.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-__________f80faa2a.jpg',
      },
    ],
    release: {
      versionName: '1.0.0',
      versionCode: 100,
      publishedAt: '2026-12',
      titleAr: 'الإصدار الرسمي 1.0.0 — آلة حاسبة حديثة (Modern Calculator)',
      titleEn: 'Modern Calculator Official v1.0.0',
      summaryAr:
        'انطلاقة متكاملة تجمع الحاسبة اليومية مع 12 أداة علمية وهندسية ومالية وبرمجية بدون أي إعلانات أو تتبع وبعمل كامل دون اتصال.',
      summaryEn:
        'Complete Android launch pairing daily speed with 12+ scientific, graphing, matrix, programmer, geometry, and finance tools 100% offline.',
      highlightsAr: [
        'الآلة العلمية، الرسم البياني التفاعلي، المصفوفات، وتبسيط الكسور بالخطوات',
        'حاسبة المبرمجين (HEX/DEC/BIN) والإنترنت والباقة والمالية والطب والفيزياء',
        'تطبيق آمن 100% يعمل دون اتصال وخالٍ تماماً من الإعلانات والتتبع',
      ],
      highlightsEn: [
        'Scientific math, interactive curve graphing, matrices, and step-by-step fractions',
        'Programmer HEX/DEC/BIN bit matrix, Internet usage tracker, Financial, Geometry & BMI',
        '100% offline privacy with zero ads or trackers across all suites',
      ],
      requirementsAr: 'أندرويد 7.0 فأحدث · يعمل دون اتصال بالإنترنت بالكامل وبلا إعلانات',
      requirementsEn: 'Android 7.0+ · Works 100% offline with zero ads',
    },
    faqs: [
      {
        id: 'mc-q1',
        questionAr: 'ما الأدوات العلمية والعملية المدمجة داخل التطبيق غير الحساب الأساسي؟',
        questionEn: 'What specialized calculators are included besides standard math?',
        answerAr:
          'يضم التطبيق 12+ أداة تشمل الآلة العلمية، الرسم البياني للدوال، المعادلات والمصفوفات، الكسور بالخطوات، درجة الحرارة، تحويل الوحدات، حاسبة الإنترنت، حاسبة المبرمجين HEX/DEC/BIN، الهندسة 2D/3D، التاريخ والعمر، الحاسبة المالية، الطب (BMI)، والإحصاء والفيزياء.',
        answerEn:
          'It includes 12+ suites: Scientific, Function Graphing, Equations & Matrices, Step Fractions, Temperature, Units, Internet Bandwidth, Programmer HEX/DEC/BIN, 2D/3D Geometry, Date/Age, Financial VAT/Loans, Medical/BMI, and Statistics/Physics.',
      },
      {
        id: 'mc-q2',
        questionAr: 'هل يتطلب التطبيق إنترنت أو يحتوي على إعلانات؟',
        questionEn: 'Does Modern Calculator require internet or show ads?',
        answerAr:
          'لا إطلاقاً؛ التطبيق آمن 100%، يعمل بالكامل دون اتصال بالإنترنت، وخالٍ من الإعلانات والتتبع.',
        answerEn:
          'No. Modern Calculator is 100% offline, completely ad-free, and does not track user activity.',
      },
      {
        id: 'mc-q3',
        questionAr: 'هل يمكنني تجربة واجهة حسابية تفاعلية قبل تحميل APK؟',
        questionEn: 'Can I preview a live calculator right on this page?',
        answerAr:
          'نعم، يمكنك تجربة الحاسبة التفاعلية الحية أعلاه بالإضافة إلى استعراض جميع شاشات الأدوات الرسمية في معرض اللقطات.',
        answerEn:
          'Yes! Try the interactive calculator preview above and inspect every real suite capture in the screenshots gallery.',
      },
    ],
    downloadHeadingAr: 'تحميل وتثبيت تطبيق آلة حاسبة حديثة الرسمي',
    downloadHeadingEn: 'Download and Install Modern Calculator APK',
    downloadSubtextAr:
      'احصل على الحزمة الرسمية الكاملة لأجهزة أندرويد مجاناً دون إعلانات أو تتبع عبر بوابة التحميل الآمنة.',
    downloadSubtextEn:
      'Download the verified offline, ad-free Android package directly from our secure portal.',
  },

  'motivation-dose': {
    slug: 'motivation-dose',
    heroBadgeAr: 'الصفحة الرسمية لتطبيق جرعة تحفيز — Jar’ah',
    heroBadgeEn: "Official Motivation Dose (Jar'ah) Product Page",
    heroHeadlineAr: 'مساحة إنسانية هادئة ليومك — تتكيّف مع شعورك واسمك وصيغة خطابك',
    heroHeadlineEn: "A gentle daily companion shaped around your mood, name, and personal rhythm",
    overviewHeadingAr: 'لأن كل إنسان يستحق جرعة من الأمل والهدوء',
    overviewHeadingEn: 'Gentle, grounded encouragement built around how you actually feel',
    overviewLeadAr:
      'وُلد تطبيق «جرعة تحفيز — Jar’ah» ليمنحك مساحة رقمية دافئة لا تضغط عليك ولا تقارنك بغيرك؛ تبدأ بالتعارف معك لاختيار اسمك وصيغة خطابك واهتماماتك، ثم تقترح «جرعة اليوم» وتتيح اختيار شعورك من بين 9 حالات، مع قسم «اكتشف» الذي يضم 40 مادة ملهمة و7 تحديات بسيطة قابلة للتطبيق.',
    overviewLeadEn:
      "Motivation Dose (Jar'ah) welcomes you by name, respects your preferred address form (masculine, feminine, or neutral), invites honest check-ins across 9 daily emotions alongside Today’s Dose, and curates a calm Discover shelf with 40 inspiring reads and 7 bite-sized practical challenges.",
    pillars: [
      {
        titleAr: 'تفاعل مع شعورك اليوم',
        titleEn: '9-State Mood Check-In',
        descAr: 'حالات حزين، مرهق، متوتر، محبط، سعيد، مشتت، وحيد، خائف، أو غاضب لتصلك كلمات تلائم لحظتك.',
        descEn: 'Reflect across 9 honest emotional states to receive grounded encouragement tailored to the moment.',
      },
      {
        titleAr: 'تخصيص الاسم وصيغة الخطاب',
        titleEn: 'Personal Address & Preferences',
        descAr: 'اختيار اسمك، صيغة المذكّر أو المؤنّث أو المحايدة، موضوعاتك، وطول النصوص وفترة عدم التكرار.',
        descEn: 'Customize your name, grammatical form, interests, quote length, and anti-repeat interval.',
      },
      {
        titleAr: 'مكتبة اكتشف: 40 مادة و7 تحديات',
        titleEn: 'Discover: 40 Reads & 7 Challenges',
        descAr: 'تصفح رسائل ملهمة وقصصاً ونصائح عملية وتحديات خطوة بخطوة بخصوصية محلية تامة.',
        descEn: 'Browse curated stories, calming guidance, interactive prompts, and actionable mini challenges locally.',
      },
    ],
    features: [
      {
        id: 'md-f1',
        index: '01',
        group: 'core',
        icon: 'sun',
        titleAr: 'جرعة اليوم وشبكة «كيف تشعر اليوم؟»',
        titleEn: "Today's Dose & 9 Emotional States",
        summaryAr:
          'واجهة رئيسية هادئة ترحب بك بالاسم وتعرض جرعة اليوم المخصصة مع 9 خيارات شعورية (حزين، مرهق، متوتر، محبط، سعيد، مشتت، وحيد، خائف، غاضب).',
        summaryEn:
          'Warm greeting with Today’s Dose and 9 distinct check-in states so your reflection meets where your day actually is.',
      },
      {
        id: 'md-f2',
        index: '02',
        group: 'workflow',
        icon: 'sparkles',
        titleAr: 'قسم «اكتشف» بـ 40 مادة و7 تحديات عملية',
        titleEn: 'Discover Library & Step Challenges',
        summaryAr:
          'مكتبة هادئة تضم 40 مادة ملهمة و7 تحديات بسيطة (مثل ترتيب مساحة العمل والراحة النفسية وتنظيم الوقت) مع قائمة مهام خطوة بخطوة.',
        summaryEn:
          'Calm library offering 40 thoughtful materials and 7 checklist-guided micro-challenges without rush or pressure.',
      },
      {
        id: 'md-f3',
        index: '03',
        group: 'core',
        icon: 'sliders',
        titleAr: 'رحلة تعارف ذكية من 4 خطوات',
        titleEn: '4-Step Personal Onboarding',
        summaryAr:
          'حدد اسمك المحبب، وصيغة الخطاب (المذكّر، المؤنّث، أو المحايدة)، واهتماماتك من 10 موضوعات منها تطوير الذات والثقة بالنفس والراحة النفسية.',
        summaryEn:
          'Choose your nickname, grammatical address style (masculine/feminine/neutral), and favorite focus topics.',
      },
      {
        id: 'md-f4',
        index: '04',
        group: 'workflow',
        icon: 'bookmark',
        titleAr: 'تفضيلات النصوص والقصص وعدم التكرار',
        titleEn: 'Stories, Prompts & Anti-Repeat Control',
        summaryAr:
          'تحكّم كامل بتضمين القصص الملهمة والأسئلة التفاعلية، اختيار الطول المفضل (متنوع، قصير، متوسط)، وفترة عدم تكرار نفس العنصر.',
        summaryEn:
          'Toggle short stories and interactive prompts, set text length (Varied/Short/Medium), and adjust the repeat-cooldown days.',
      },
      {
        id: 'md-f5',
        index: '05',
        group: 'privacy',
        icon: 'shield',
        titleAr: 'بيانات محلية بالكامل مع زر الحذف الفوري',
        titleEn: '100% Local Data & One-Tap Reset',
        summaryAr:
          'ملفك الشخصي وتفضيلاتك ومحفوظاتك تُخزّن محلياً على جهازك فقط، مع زر مباشر لحذف جميع البيانات المحلية بالكامل في أي وقت.',
        summaryEn:
          'Your name, preferences, and saved favorites stay on-device only, with one-tap complete local data wipe anytime.',
      },
      {
        id: 'md-f6',
        index: '06',
        group: 'privacy',
        icon: 'clock',
        titleAr: 'فلسفة إنسانية صادقة بلا مبالغات',
        titleEn: 'Honest Companion, Zero Hype',
        summaryAr:
          'كما توضح رسالة المطوّر Mohammed Elsir: ليس تطبيقاً علاجياً ولا مستودعاً عشوائياً، بل رفيق هادئ يعيدك لتوازنك برفق.',
        summaryEn:
          'Transparently framed as an empathetic daily reflection companion—not therapy or clinical replacement.',
      },
    ],
    screenshotSlots: [
      {
        id: 'md-shot-1',
        index: '01',
        sectionAr: 'الرئيسية والمشاعر',
        sectionEn: 'Home & Moods',
        titleAr: 'الواجهة الرئيسية: جرعة اليوم و«كيف تشعر اليوم؟»',
        titleEn: "Home View: Today's Dose & 9-Emotion Grid",
        captionAr:
          'الترحيب الشخصي بالاسم في الأعلى، بطاقة جرعة اليوم التفاعلية، وشبكة 9 مشاعر (حزين، مرهق، متوتر، محبط، سعيد، مشتت، وحيد، خائف، غاضب).',
        captionEn:
          'Personalized welcome banner, Today’s Dose card, and the 9-state emotional grid supporting honest daily pauses.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________37291dd4.jpg',
      },
      {
        id: 'md-shot-2',
        index: '02',
        sectionAr: 'شاشة البداية',
        sectionEn: 'Splash Identity',
        titleAr: 'شاشة الإطلاق الهادئة لتطبيق جرعة تحفيز',
        titleEn: 'Serene Splash Screen · Family Apps',
        captionAr:
          'هوية دافئة باللون الكريمي وقلادة القلب التراكوتا مع الشعار الأساسي: «لأن كل إنسان يستحق جرعة من الأمل — مساحة إنسانية هادئة ليومك».',
        captionEn:
          'Warm linen-and-terracotta emblem intro introducing Jar’ah as a calm human-centered daily sanctuary.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________e12ab31b.jpg',
      },
      {
        id: 'md-shot-3',
        index: '03',
        sectionAr: 'مكتبة اكتشف',
        sectionEn: 'Discover & Challenges',
        titleAr: 'قسم اكتشف: 40 مادة ملهمة و7 تحديات بسيطة',
        titleEn: 'Discover Hub: 40 Curated Reads & 7 Mini Challenges',
        captionAr:
          'مكتبة هادئة تتيح تصفح رسائل ونصائح وتحديات عملية مصنفة بالمدة والخطوات مثل ترتيب مساحة العمل أو الراحة النفسية.',
        captionEn:
          'Explore curated letters, practical advice, and step-by-step gentle challenges such as decluttering or mindfulness breaks.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________bf310ba0.jpg',
      },
      {
        id: 'md-shot-4',
        index: '04',
        sectionAr: 'التعارف (١/٤)',
        sectionEn: 'Onboarding · Name',
        titleAr: 'الخطوة الأولى: اختيار الاسم أو اللقب المحبّب',
        titleEn: 'Onboarding 1/4: Choose Your Greeting Name',
        captionAr:
          'بداية دافئة لاختيار الاسم أو اللقب الذي تحب أن يرحّب بك به التطبيق في كل زيارة لتجربة قريبة وشخصية.',
        captionEn:
          'First onboarding card inviting users to set the friendly name or nickname displayed across every visit.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________d326dca3.jpg',
      },
      {
        id: 'md-shot-5',
        index: '05',
        sectionAr: 'التعارف (٢/٤)',
        sectionEn: 'Onboarding · Tone',
        titleAr: 'الخطوة الثانية: تحديد صيغة الخطاب اللغوية',
        titleEn: 'Onboarding 2/4: Preferred Address Tone',
        captionAr:
          'ميزة ذكية تتيح اختيار صيغة المذكّر، صيغة المؤنّث، أو الصياغة العامة المحايدة مع معاينة حية لكل أسلوب.',
        captionEn:
          'Select Masculine, Feminine, or Neutral Arabic address phrasing with live example previews.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________0c9240f6.jpg',
      },
      {
        id: 'md-shot-6',
        index: '06',
        sectionAr: 'التعارف (٤/٤)',
        sectionEn: 'Onboarding · Topics',
        titleAr: 'الخطوة الرابعة: اختيار الموضوعات التي تهمك الآن',
        titleEn: 'Onboarding 4/4: Select Topics & Interests',
        captionAr:
          'شبكة 10 موضوعات شاملة من تطوير الذات والثقة بالنفس والدراسة والتعلم وحتى التعامل مع الضغوط وبناء العادات.',
        captionEn:
          '10 personal growth interests including self-confidence, study focus, stress care, habit building, and time rhythm.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________747dd87f.jpg',
      },
      {
        id: 'md-shot-7',
        index: '07',
        sectionAr: 'التفضيلات',
        sectionEn: 'Preferences',
        titleAr: 'الإعدادات: تخصيص القصص، الطول، وفترة عدم التكرار',
        titleEn: 'Personal Settings & Reading Cadence',
        captionAr:
          'التحكم في عرض القصص الملهمة والأسئلة التفاعلية، طول النصوص (متنوع/قصير/متوسط)، وتحديد فترة عدم تكرار نفس العنصر بالأيام.',
        captionEn:
          'Fine-tune story cards, interactive prompts, preferred reading length, and day-gap anti-repetition slider.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________1b1899cb.jpg',
      },
      {
        id: 'md-shot-8',
        index: '08',
        sectionAr: 'حول جرعة',
        sectionEn: 'About & Story',
        titleAr: 'حول تطبيق جرعة (Jar’ah): الفلسفة الإنسانية ومنهجية العمل',
        titleEn: "About Jar'ah: Philosophy & Calm Design Story",
        captionAr:
          'صفحة «حول تطبيق جرعة» التي توضح فكرة إنشاء مساحة لا تضغط على المستخدم ولا تستنزف انتباهه.',
        captionEn:
          'In-app overview explaining Jar’ah’s grounded philosophy of calm reflection without comparisons or notification fatigue.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________5e13cffd.jpg',
      },
      {
        id: 'md-shot-9',
        index: '09',
        sectionAr: 'رسالة المطوّر والخصوصية',
        sectionEn: 'Developer & Privacy',
        titleAr: 'عن التطبيق ورسالة المطوّر Mohammed Elsir والتحكم بالبيانات',
        titleEn: 'Developer Note & Complete Local Data Control',
        captionAr:
          'زر حذف البيانات المحلية بالكامل مع بطاقة «عن التطبيق» ورسالة المطوّر Mohammed Elsir ضمن منظومة Family Apps.',
        captionEn:
          'Dedicated local data deletion control paired with founder note from Mohammed Elsir · Family Apps.',
        recommendedSize: '720 × 1560 px',
        imageUrl: '/assets/aistudio/Screenshot_________-_________e53e671b.jpg',
      },
    ],
    release: {
      versionName: '1.3',
      versionCode: 130,
      publishedAt: '2026-12',
      titleAr: 'الإصدار الرسمي v1.3 لتطبيق جرعة تحفيز — Jar’ah',
      titleEn: "Motivation Dose (Jar'ah) Release v1.3",
      summaryAr:
        'تجربة متكاملة تشمل الترحيب بالاسم وصيغة الخطاب، 9 حالات شعورية يومية، مكتبة اكتشف بـ 40 مادة و7 تحديات عملية، وتفضيلات القراءة وعدم التكرار.',
      summaryEn:
        'Refined personalized onboarding (name & address tone), 9 emotional check-ins, 40-read Discover shelf with 7 practical challenges, and local-only data control.',
      highlightsAr: [
        'دعم تخصيص الاسم وصيغة الخطاب (المذكّر / المؤنّث / المحايدة) و10 اهتمامات',
        'مكتبة اكتشف تضم 40 مادة ملهمة و7 تحديات بسيطة قابلة للتطبيق',
        'تحكم كامل بتضمين القصص والأسئلة التفاعلية ومدة عدم التكرار على الجهاز فقط',
      ],
      highlightsEn: [
        'Custom name greeting, masculine/feminine/neutral address tone, and 10 topics',
        'Discover hub featuring 40 uplifting reads and 7 actionable micro-challenges',
        'Local preferences for story prompts, text length, and repeat-cooldown interval',
      ],
      requirementsAr: 'أندرويد 7.0 فأحدث · جميع التفضيلات والمحفوظات محلية بالكامل',
      requirementsEn: 'Android 7.0+ · All preferences and favorites stored strictly on-device',
    },
    faqs: [
      {
        id: 'md-q1',
        questionAr: 'كيف يخصّص تطبيق جرعة تحفيز الرسائل لتناسب يومي؟',
        questionEn: 'How does Motivation Dose tailor passages to my day?',
        answerAr:
          'من خلال 4 خطوات تعارف تحدد فيها اسمك وصيغة الخطاب التي تفضلها واهتماماتك، بالإضافة إلى اختيار شعورك اليومي من 9 حالات في الشاشة الرئيسية.',
        answerEn:
          'Through quick 4-step onboarding (your name, preferred address tone, and selected interests) plus the 9-emotion daily check-in right on the home screen.',
      },
      {
        id: 'md-q2',
        questionAr: 'أين تُحفظ بياناتي وتفضيلاتي الشخصية؟',
        questionEn: 'Where are my personal name and preferences stored?',
        answerAr:
          'تُحفظ محلياً داخل جهازك فقط ولا يتطلب التطبيق إنشاء حساب، مع توفر زر مباشر في الإعدادات لحذف جميع بياناتك المحلية بالكامل متى شئت.',
        answerEn:
          'Strictly locally on your phone with zero login required—and you can delete all local data in one tap from Settings.',
      },
      {
        id: 'md-q3',
        questionAr: 'هل التطبيق مجاني وهل يمكنني تجربة عبارات منه هنا؟',
        questionEn: 'Is the Android APK free and can I preview quotes here?',
        answerAr:
          'نعم، التطبيق مجاني بالكامل لأجهزة أندرويد، ويمكنك تجربة بطاقات التصفح التفاعلية أعلاه واستعراض جميع شاشات التطبيق الرسمية.',
        answerEn:
          'Yes, it is completely free for Android, and you can flip interactive cards above or inspect all 9 app captures in the gallery.',
      },
    ],
    downloadHeadingAr: 'تحميل وتثبيت تطبيق جرعة تحفيز (Jar’ah) الرسمي',
    downloadHeadingEn: 'Download and Install Motivation Dose APK',
    downloadSubtextAr:
      'احصل على النسخة الرسمية لأجهزة أندرويد مجاناً عبر صفحة التحميل المعتمدة.',
    downloadSubtextEn:
      'Get the official Android release package free through the verified download portal.',
  },
};

export interface MotivationSampleQuote {
  id: string;
  categoryAr: string;
  categoryEn: string;
  quoteAr: string;
  quoteEn: string;
}

export const MOTIVATION_PREVIEW_QUOTES: MotivationSampleQuote[] = [
  {
    id: 'mq-1',
    categoryAr: 'ثبات واستمرارية',
    categoryEn: 'Steady Progress',
    quoteAr: 'الخطوة الصغيرة المنتظمة كل يوم تتفوق على الحماس العابر الذي ينقطع سريعاً.',
    quoteEn: 'A small steady step repeated daily outlasts bursts of enthusiasm that fade quickly.',
  },
  {
    id: 'mq-2',
    categoryAr: 'وضوح التركيز',
    categoryEn: 'Calm Focus',
    quoteAr: 'رتّب مهمة واحدة الآن وأتقنها، فالصفاء يأتي من الإنجاز الهادئ لا من كثرة التشتيت.',
    quoteEn: 'Settle on one meaningful task right now; clarity grows from calm completion.',
  },
  {
    id: 'mq-3',
    categoryAr: 'الامتنان والبداية',
    categoryEn: 'Fresh Perspective',
    quoteAr: 'كل صباح هو صفحة غير مكتوبة بعد؛ ابدأها بنية صافية وعمل متقن ولو كان يسيراً.',
    quoteEn: 'Every morning arrives as an unwritten page—begin it with clarity and honest craft.',
  },
  {
    id: 'mq-4',
    categoryAr: 'الصبر والنمو',
    categoryEn: 'Patience & Craft',
    quoteAr: 'البذور التي تنمو بعمق تأخذ وقتها تحت السطح قبل أن ترى أثرها المثمر.',
    quoteEn: 'Roots grow quietly beneath the surface long before visible progress appears.',
  },
];

export const FLASH_DEMO_CATEGORIES: Array<{
  id: string;
  labelAr: string;
  labelEn: string;
  sizeGb: number;
  safeReviewable: boolean;
}> = [
  { id: 'media', labelAr: 'الصور ومقاطع الفيديو الكبيرة', labelEn: 'Large Photos & Videos', sizeGb: 4.8, safeReviewable: true },
  { id: 'downloads', labelAr: 'ملفات التنزيلات وحزم APK', labelEn: 'Downloads & Old APKs', sizeGb: 1.6, safeReviewable: true },
  { id: 'temp', labelAr: 'المخلفات والملفات المؤقتة', labelEn: 'Residual Temporary Cache', sizeGb: 0.9, safeReviewable: true },
  { id: 'system', labelAr: 'ملفات النظام المحمية', labelEn: 'Protected System Storage', sizeGb: 11.2, safeReviewable: false },
];

export function getFlagshipSubNavItems(lang: Language) {
  const isAr = lang === 'ar';
  return [
    { id: 'overview', label: isAr ? 'عن التطبيق' : 'About' },
    { id: 'features', label: isAr ? 'المميزات' : 'Features' },
    { id: 'interactive', label: isAr ? 'معاينة حية' : 'Live Preview' },
    { id: 'screenshots', label: isAr ? 'اللقطات' : 'Screenshots' },
    { id: 'updates', label: isAr ? 'التحديثات' : 'Updates' },
    { id: 'feedback', label: isAr ? 'التقييم والدعم' : 'Reviews & Support' },
    { id: 'download', label: isAr ? 'التحميل' : 'Download' },
  ];
}
