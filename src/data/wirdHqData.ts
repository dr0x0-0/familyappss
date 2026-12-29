export type WirdSubRoute =
  | 'home'
  | 'features'
  | 'screenshots'
  | 'rating'
  | 'reviews'
  | 'updates'
  | 'plus'
  | 'support'
  | 'download'
  | 'privacy'
  | 'not-found';

export interface WirdNavItem {
  route: WirdSubRoute;
  path: string;
  labelAr: string;
  labelEn: string;
}

export const WIRD_ROUTES: Record<Exclude<WirdSubRoute, 'not-found'>, string> = {
  home: '/wird',
  features: '/wird/features',
  screenshots: '/wird/screenshots',
  rating: '/wird/rating',
  reviews: '/wird/reviews',
  updates: '/wird/updates',
  plus: '/wird/plus',
  support: '/wird/support',
  download: '/wird/download',
  privacy: '/wird/privacy',
};

/**
 * Primary top-bar navigation items (kept concise for clean single-row layout).
 */
export const WIRD_PRIMARY_NAV: WirdNavItem[] = [
  { route: 'home', path: '/wird', labelAr: 'الرئيسية', labelEn: 'Home' },
  { route: 'features', path: '/wird/features', labelAr: 'المميزات', labelEn: 'Features' },
  { route: 'screenshots', path: '/wird/screenshots', labelAr: 'اللقطات', labelEn: 'Gallery' },
  { route: 'rating', path: '/wird/rating', labelAr: 'التقييم', labelEn: 'Rate' },
  { route: 'updates', path: '/wird/updates', labelAr: 'التحديثات', labelEn: 'Updates' },
  { route: 'plus', path: '/wird/plus', labelAr: 'WIRD Plus', labelEn: 'WIRD Plus' },
  { route: 'support', path: '/wird/support', labelAr: 'الدعم', labelEn: 'Support' },
];

export const WIRD_FOOTER_LINKS: {
  groupAr: string;
  groupEn: string;
  items: WirdNavItem[];
}[] = [
  {
    groupAr: 'استكشاف وِرد',
    groupEn: 'Explore WIRD',
    items: [
      { route: 'home', path: '/wird', labelAr: 'الصفحة الرئيسية', labelEn: 'Overview' },
      { route: 'features', path: '/wird/features', labelAr: 'المميزات', labelEn: 'Features' },
      { route: 'screenshots', path: '/wird/screenshots', labelAr: 'لقطات التطبيق', labelEn: 'Screenshots' },
      { route: 'plus', path: '/wird/plus', labelAr: 'WIRD Plus', labelEn: 'WIRD Plus' },
      { route: 'download', path: '/wird/download', labelAr: 'تحميل وِرد', labelEn: 'Download WIRD' },
    ],
  },
  {
    groupAr: 'المجتمع والمتابعة',
    groupEn: 'Community & Releases',
    items: [
      { route: 'updates', path: '/wird/updates', labelAr: 'أخبار وتحديثات WIRD', labelEn: 'News & Updates' },
      { route: 'rating', path: '/wird/rating', labelAr: 'تقييم WIRD', labelEn: 'Rate WIRD' },
      { route: 'reviews', path: '/wird/reviews', labelAr: 'ماذا يقول المستخدمون؟', labelEn: 'User Reviews' },
      { route: 'support', path: '/wird/support', labelAr: 'مركز دعم WIRD', labelEn: 'Support Center' },
      { route: 'privacy', path: '/wird/privacy', labelAr: 'سياسة الخصوصية', labelEn: 'Privacy Policy' },
    ],
  },
];

export function parseWirdSubRoute(
  pathname: string,
  hash = '',
  search = ''
): { isWird: boolean; subRoute: WirdSubRoute } {
  const cleanPath = pathname.trim().toLowerCase().replace(/\/+$/, '');
  const cleanHash = hash.trim().toLowerCase().replace(/\/+$/, '');

  let candidate: string | null = null;

  if (cleanPath === '/wird' || cleanPath.startsWith('/wird/')) {
    candidate = cleanPath;
  } else if (cleanHash === '#/wird' || cleanHash.startsWith('#/wird/')) {
    candidate = cleanHash.slice(1);
  } else if (cleanHash === '#wird' || cleanHash.startsWith('#wird/')) {
    candidate = `/${cleanHash.slice(1)}`;
  } else if (search) {
    try {
      const params = new URLSearchParams(search);
      const page = params.get('page')?.trim().toLowerCase();
      if (page === 'wird') {
        const sub = params.get('sub')?.trim().toLowerCase() || '';
        candidate = sub ? `/wird/${sub}` : '/wird';
      }
    } catch {
      // Ignore malformed query string
    }
  }

  if (candidate === null) {
    return { isWird: false, subRoute: 'home' };
  }

  const tail = candidate.replace(/^\/wird\/?/, '').split('?')[0];
  switch (tail) {
    case '':
      return { isWird: true, subRoute: 'home' };
    case 'features':
      return { isWird: true, subRoute: 'features' };
    case 'screenshots':
      return { isWird: true, subRoute: 'screenshots' };
    case 'rating':
      return { isWird: true, subRoute: 'rating' };
    case 'reviews':
      return { isWird: true, subRoute: 'reviews' };
    case 'updates':
      return { isWird: true, subRoute: 'updates' };
    case 'plus':
      return { isWird: true, subRoute: 'plus' };
    case 'support':
      return { isWird: true, subRoute: 'support' };
    case 'download':
      return { isWird: true, subRoute: 'download' };
    case 'privacy':
      return { isWird: true, subRoute: 'privacy' };
    default:
      return { isWird: true, subRoute: 'not-found' };
  }
}

export type WirdFeatureGroup = 'all' | 'quran' | 'prayer' | 'adhkar' | 'experience';

export interface WirdFeatureItem {
  id: string;
  index: string;
  icon:
    | 'book-open'
    | 'headphones'
    | 'clock'
    | 'bell'
    | 'compass'
    | 'sun-moon'
    | 'circle-dot'
    | 'heart-handshake'
    | 'sparkles'
    | 'calendar-days'
    | 'layout-grid'
    | 'languages'
    | 'eye'
    | 'wifi-off';
  group: Exclude<WirdFeatureGroup, 'all'>;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  availabilityNoteAr?: string;
  availabilityNoteEn?: string;
}

export const WIRD_FEATURES: WirdFeatureItem[] = [
  {
    id: 'quran',
    index: '01',
    icon: 'book-open',
    group: 'quran',
    titleAr: 'القرآن الكريم',
    titleEn: 'The Holy Quran',
    summaryAr: '114 سورة برسم عثماني موثوق ضمن واجهة قراءة واضحة ومنظمة تدعم المتابعة اليومية.',
    summaryEn: '114 surahs in authentic Uthmani script within a calm, organized reading view.',
  },
  {
    id: 'audio-recitations',
    index: '02',
    icon: 'headphones',
    group: 'quran',
    titleAr: 'التلاوات الصوتية',
    titleEn: 'Audio Recitations',
    summaryAr: 'تلاوة كاملة للقرآن الكريم بصوت الشيخ ياسر الدوسري مع التحميل والاستماع بالخلفية، إضافةً لمكتبة الأذكار الصوتية.',
    summaryEn: 'Full Quran recitation by Sheikh Yasser Al-Dosari with download and background playback, plus audio Adhkar.',
  },
  {
    id: 'prayer-times',
    index: '03',
    icon: 'clock',
    group: 'prayer',
    titleAr: 'مواقيت الصلاة',
    titleEn: 'Prayer Times',
    summaryAr: 'حساب فلكي دقيق للصلوات الخمس ووقت الضحى والأوابين ومنتصف الليل والثلث الأخير مع اختيار GPS أو المدينة وطريقة الحساب (أم القرى).',
    summaryEn: 'Accurate astronomical prayer times, Duha, midnight, and last third of the night with GPS/city selection and Umm Al-Qura calculation.',
  },
  {
    id: 'prayer-alerts',
    index: '04',
    icon: 'bell',
    group: 'prayer',
    titleAr: 'التنبيهات المتعلقة بالصلاة',
    titleEn: 'Prayer Alerts',
    summaryAr: 'تنبيهات هادئة قابلة للتنظيم تساعدك على التذكير بأوقات الصلاة دون إزعاج أو ضجيج.',
    summaryEn: 'Calm, configurable notifications that remind you of upcoming prayer times without clutter.',
  },
  {
    id: 'qibla',
    index: '05',
    icon: 'compass',
    group: 'prayer',
    titleAr: 'اتجاه القبلة',
    titleEn: 'Qibla Direction',
    summaryAr: 'أداة واضحة ومباشرة لتحديد اتجاه القبلة بسهولة أينما كنت.',
    summaryEn: 'A direct, easy-to-read compass tool to find the Qibla direction wherever you are.',
  },
  {
    id: 'daily-adhkar',
    index: '06',
    icon: 'sun-moon',
    group: 'adhkar',
    titleAr: 'الأذكار اليومية',
    titleEn: 'Daily Adhkar',
    summaryAr: 'مكتبة الأذكار الكبرى (203 ذكراً مأثوراً مع بحث فوري)، وأذكار الصباح والمساء وبعد الصلاة والنوم مع الأذكار الصوتية.',
    summaryEn: 'Encyclopedia of 203 authentic Adhkar with instant search, morning/evening/post-prayer/sleep collections, and audio playback.',
  },
  {
    id: 'tasbih',
    index: '07',
    icon: 'circle-dot',
    group: 'adhkar',
    titleAr: 'المسبحة الإلكترونية',
    titleEn: 'Digital Tasbih',
    summaryAr: 'مسبحة رقمية هادئة وبسيطة تعينك على التسبيح والذكر بتركيز وسلاسة.',
    summaryEn: 'A calm, minimal digital counter designed for focused and effortless remembrance.',
  },
  {
    id: 'duas',
    index: '08',
    icon: 'heart-handshake',
    group: 'adhkar',
    titleAr: 'الأدعية',
    titleEn: 'Supplications (Duas)',
    summaryAr: 'مجموعة منتقاة ومرتبة من الأدعية المأثورة لتسهيل الوصول إليها في الأوقات اليومية.',
    summaryEn: 'A curated, organized collection of supplications ready whenever you need them.',
  },
  {
    id: 'khushu',
    index: '09',
    icon: 'sparkles',
    group: 'adhkar',
    titleAr: 'الخشوع',
    titleEn: 'Khushu & Tranquility',
    summaryAr: 'بيئة استخدام تقلّل التشتت البصري لتمنح لحظات الذكر والعبادة قدراً أكبر من السكينة والحضور.',
    summaryEn: 'A distraction-free experience tailored to nurture stillness and presence during worship.',
  },
  {
    id: 'ramadan-corner',
    index: '10',
    icon: 'calendar-days',
    group: 'adhkar',
    titleAr: 'ركن رمضان',
    titleEn: 'Ramadan Corner',
    summaryAr: 'مساحة موسمية مخصصة لتنظيم الأوراد والعبادات الرمضانية عند حلول الشهر الفضيل.',
    summaryEn: 'A dedicated seasonal space for organizing daily devotion throughout Ramadan.',
  },
  {
    id: 'quick-access',
    index: '11',
    icon: 'layout-grid',
    group: 'experience',
    titleAr: 'الوصول السريع للأدوات',
    titleEn: 'Quick Tool Access',
    summaryAr: 'انتقال مباشر وسريع إلى أهم أدوات التطبيق اليومية بأقل عدد من الخطوات.',
    summaryEn: 'Direct navigation to everyday worship tools with minimal steps.',
  },
  {
    id: 'arabic-ux',
    index: '12',
    icon: 'languages',
    group: 'experience',
    titleAr: 'تجربة استخدام عربية سهلة',
    titleEn: 'Seamless Arabic Experience',
    summaryAr: 'مصمم بالعربية واتجاه RTL أولاً مع خطوط واضحة ومصطلحات قريبة ومفهومة.',
    summaryEn: 'Built Arabic-first with proper RTL layout, crisp typography, and natural phrasing.',
  },
  {
    id: 'eye-comfort',
    index: '13',
    icon: 'eye',
    group: 'experience',
    titleAr: 'تصميم مريح للعين',
    titleEn: 'Eye-Friendly Design',
    summaryAr: 'تناغم لوني بين الأخضر الزمردي والعاجي والذهبي الهادئ لتجربة قراءة مريحة وطويلة.',
    summaryEn: 'A harmonious emerald, ivory, and soft-gold palette crafted for prolonged reading comfort.',
  },
  {
    id: 'offline-access',
    index: '14',
    icon: 'wifi-off',
    group: 'experience',
    titleAr: 'الوصول لبعض المحتويات دون اتصال',
    titleEn: 'Selective Offline Access',
    summaryAr: 'إمكانية الوصول إلى بعض المحتويات دون اتصال بالإنترنت بحسب ما يدعمه الإصدار المثبّت فعلياً.',
    summaryEn: 'Access select content offline depending on what your installed app version supports.',
    availabilityNoteAr: 'يعتمد توفر كل محتوى دون اتصال على الإصدار الفعلي للتطبيق.',
    availabilityNoteEn: 'Offline availability depends on the specific installed release.',
  },
];

export type WirdScreenshotCategory =
  | 'all'
  | 'home'
  | 'quran'
  | 'adhkar'
  | 'worship'
  | 'system';

export const WIRD_SCREENSHOT_CATEGORIES: {
  id: WirdScreenshotCategory;
  labelAr: string;
  labelEn: string;
}[] = [
  { id: 'all', labelAr: 'الكل', labelEn: 'All' },
  { id: 'home', labelAr: 'الرئيسية والترحيب', labelEn: 'Home & Welcome' },
  { id: 'quran', labelAr: 'القرآن والصوتيات', labelEn: 'Quran & Audio' },
  { id: 'adhkar', labelAr: 'الأذكار والأدعية والمسبحة', labelEn: 'Adhkar & Tasbih' },
  { id: 'worship', labelAr: 'الخشوع والمواقيت ورمضان', labelEn: 'Prayer & Ramadan' },
  { id: 'system', labelAr: 'التنبيهات والتخصيص', labelEn: 'Alerts & Themes' },
];

export interface WirdMediaSlot {
  id: string;
  category: Exclude<WirdScreenshotCategory, 'all'>;
  sectionLabelAr: string;
  sectionLabelEn: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
  recommendedSize: string;
  imageUrl: string | null;
  verified?: boolean;
}

/**
 * All 22 authentic official assets uploaded directly from WIRD | وِرد
 * (1 official app icon + 21 in-app screenshots).
 * Every description strictly matches the actual visual contents of its file.
 */
export const WIRD_VERIFIED_ASSETS = {
  // Official app icon
  appIcon: '/assets/aistudio/WIRD_icons_preview_d337d6a3.jpg',

  // Home & Welcome (5)
  homeDashboard: '/assets/aistudio/Screenshot_________-_________WIRD_c293f380.jpg',
  worshipPillarsGrid: '/assets/aistudio/Screenshot_________-_________WIRD_95807dd2.jpg',
  homeStreakAndDate: '/assets/aistudio/Screenshot_________-_________WIRD_09097cb6.jpg',
  welcomeOnboarding: '/assets/aistudio/Screenshot_________-_________WIRD_a62d2449.jpg',
  corePillars: '/assets/aistudio/Screenshot_________-_________WIRD_8d900b13.jpg',

  // Quran & Audio (2)
  quranAudioHub: '/assets/aistudio/Screenshot_________-_________WIRD_9ce7f236.jpg',
  quranAudioPlayer: '/assets/aistudio/Screenshot_________-_________WIRD_e5bd5a1b.jpg',

  // Adhkar, Duas & Tasbih (5)
  adhkarLibrary: '/assets/aistudio/Screenshot_________-_________WIRD_4f15a9f2.jpg',
  dailyAthkarList: '/assets/aistudio/Screenshot_________-_________WIRD_689795d6.jpg',
  morningAthkarReader: '/assets/aistudio/Screenshot_________-_________WIRD_80bf0cba.jpg',
  duasLibrary: '/assets/aistudio/Screenshot_________-_________WIRD_bafa28f0.jpg',
  digitalMisbaha: '/assets/aistudio/Screenshot_________-_________WIRD_b3250230.jpg',

  // Khushu, Prayer Times & Ramadan (3)
  khushuSanctuary: '/assets/aistudio/Screenshot_________-_________WIRD_96b62f52.jpg',
  prayerTimesAndAdhan: '/assets/aistudio/Screenshot_________-_________WIRD_ec7516d1.jpg',
  ramadanCorner: '/assets/aistudio/Screenshot_________-_________WIRD_21e237b3.jpg',

  // Alerts, Customization & About (6)
  audioQuranAlerts: '/assets/aistudio/Screenshot_________-_________WIRD_2b1c40da.jpg',
  dailyQuranReminders: '/assets/aistudio/Screenshot_________-_________WIRD_ed59d332.jpg',
  iftarSuhoorAlerts: '/assets/aistudio/Screenshot_________-_________WIRD_3569f4d1.jpg',
  moreSectionsMenu: '/assets/aistudio/Screenshot_________-_________WIRD_63ce7f26.jpg',
  themesCustomization: '/assets/aistudio/Screenshot_________-_________WIRD_3e4ba616.jpg',
  aboutWird: '/assets/aistudio/Screenshot_________-_________WIRD_56942a72.jpg',
} as const;

export const WIRD_SCREENSHOT_SLOTS: WirdMediaSlot[] = [
  // ── 1. الرئيسية والترحيب (5) ──
  {
    id: 'shot-home',
    category: 'home',
    sectionLabelAr: 'الواجهة الرئيسية',
    sectionLabelEn: 'Home Screen',
    titleAr: 'الواجهة الرئيسية لتطبيق وِرد',
    titleEn: 'WIRD Home Dashboard',
    captionAr:
      'تحية الصباح، التاريخ الهجري (١٨ رجب)، بطاقة الاستعداد لرمضان ١٤٤٨ هـ، الصلاة القادمة (الظهر) مع مواقيت الصلوات الخمس، وزر الأذان ووقت قيام الليل.',
    captionEn:
      'Morning greeting, Hijri date, Ramadan 1448 card, next prayer (Dhuhr), five daily prayer times, Adhan toggle, and Qiyam time.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.homeDashboard,
    verified: true,
  },
  {
    id: 'shot-worship-grid',
    category: 'home',
    sectionLabelAr: 'أركان العبادة',
    sectionLabelEn: 'Worship Pillars',
    titleAr: 'شبكة أركان العبادة السريعة',
    titleEn: 'Quick Worship Pillars Grid',
    captionAr:
      'وصول مباشر إلى المصحف الشريف، السبحة، الأذكار الصوتية، مكتبة الأذكار، الخشوع، القبلة، أسماء الله الحسنى، الأدعية، الصلاة على النبي، والأحاديث اليومية.',
    captionEn:
      'Direct access to Quran, tasbih, audio Adhkar, Adhkar library, Khushu, Qibla, 99 Names of Allah, duas, salawat, and daily hadiths.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.worshipPillarsGrid,
    verified: true,
  },
  {
    id: 'shot-streak-date',
    category: 'home',
    sectionLabelAr: 'الالتزام والتقويم',
    sectionLabelEn: 'Streak & Hijri Date',
    titleAr: 'سلسلة الالتزام والتقويم الهجري',
    titleEn: 'Daily Streak & Hijri Calendar',
    captionAr:
      'متابعة الأيام المتتالية لإتمام الورد أو التسبيح اليومي، مع عرض التاريخ الهجري (١٨ رجب ١٤٤٨ هـ) الموافق للميلادي (الاثنين ٢٨ ديسمبر ٢٠٢٦).',
    captionEn:
      'Tracks consecutive days of completed remembrance alongside the Hijri and Gregorian dates.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.homeStreakAndDate,
    verified: true,
  },
  {
    id: 'shot-welcome',
    category: 'home',
    sectionLabelAr: 'شاشة الترحيب',
    sectionLabelEn: 'Welcome (1/5)',
    titleAr: 'شاشة الترحيب الرسمية — إصدار رمضان ١٤٤٨ هـ',
    titleEn: 'Official Welcome Screen (1/5)',
    captionAr:
      'شعار تطبيق وِرد الرسمي مع عبارة «رفيقك الإيماني الهادئ في رمضان» ولمحة سريعة عن القرآن والتلاوة والأذكار اليومية والمواقيت الدقيقة.',
    captionEn:
      'Shows the official WIRD emblem with the Ramadan 1448 welcome greeting introducing Quran recitation, daily Adhkar, and accurate prayer times.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.welcomeOnboarding,
    verified: true,
  },
  {
    id: 'shot-pillars',
    category: 'home',
    sectionLabelAr: 'الأركان الأساسية',
    sectionLabelEn: 'Core Pillars (2/5)',
    titleAr: 'شاشة الأركان الأساسية (كل ما تحتاجه في مكان واحد)',
    titleEn: 'Core Pillars Overview (2/5)',
    captionAr:
      'تستعرض الأركان الأربعة: القرآن بتلاوة الشيخ ياسر الدوسري (114 سورة برسم عثماني)، مركز المواقيت والإفطار والسحور، شبكة إشعارات الأذكار الذكية، والمسبحة ومخطط العبادات.',
    captionEn:
      'Highlights the four pillars: 114-surah Uthmani Quran with Sheikh Yasser Al-Dosari, prayer/Iftar/Suhoor hub, smart Adhkar alerts, and tasbih planner.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.corePillars,
    verified: true,
  },

  // ── 2. القرآن والصوتيات (2) ──
  {
    id: 'shot-quran-hub',
    category: 'quran',
    sectionLabelAr: 'القرآن صوتياً',
    sectionLabelEn: 'Quran Audio Hub',
    titleAr: 'القرآن الكريم صوتياً (4 قرّاء · 114 سورة)',
    titleEn: 'Quran Audio Hub (4 Reciters · 114 Surahs)',
    captionAr:
      'اختيار القارئ من بين 4 قرّاء (مثل الشيخ ياسر الدوسري وأحمد العجمي)، تسجيل رسمي موثق لـ 114 سورة مع خيار تنزيل الكل والاستماع المباشر بالخلفية.',
    captionEn:
      'Switch between 4 reciters including Sheikh Yasser Al-Dosari and Ahmad Al-Ajmi, with full 114-surah offline download and background playback.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.quranAudioHub,
    verified: true,
  },
  {
    id: 'shot-audio-player',
    category: 'quran',
    sectionLabelAr: 'مشغل التلاوة',
    sectionLabelEn: 'Live Audio Player',
    titleAr: 'مشغل التلاوة الحية والمزامنة الدقيقة',
    titleEn: 'Live Recitation Player & Ayah Sync',
    captionAr:
      'عرض سورة الفاتحة وآياتها بمزامنة دقيقة وضبط يدوي، التحكم بحجم الخط (A-/A+)، مؤقت النوم، سرعة التشغيل، تغيير القارئ، وحفظ ومشاركة الآية.',
    captionEn:
      'Live ayah-synced recitation player with manual sync adjustment, text sizing, sleep timer, playback speed, reciter switcher, and sharing.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.quranAudioPlayer,
    verified: true,
  },

  // ── 3. الأذكار والأدعية والمسبحة (5) ──
  {
    id: 'shot-adhkar',
    category: 'adhkar',
    sectionLabelAr: 'مكتبة الأذكار',
    sectionLabelEn: 'Adhkar Library',
    titleAr: 'مكتبة الأذكار · رمضان ٢٠٢٧',
    titleEn: 'Adhkar Library · Ramadan 2027',
    captionAr:
      'تصنيفات الصباح والمساء وبعد الصلاة والنوم، موسوعة جميع الأذكار الكبرى (203 ذكراً مأثوراً مع بحث فوري)، ومكتبة الأذكار الصوتية (العفاسي، فارس عباد، محمد جبريل، العتيبي).',
    captionEn:
      'Morning, evening, post-prayer, and sleep filters, a searchable 203-entry Adhkar encyclopedia, and downloadable audio Adhkar.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.adhkarLibrary,
    verified: true,
  },
  {
    id: 'shot-daily-adhkar',
    category: 'adhkar',
    sectionLabelAr: 'الأذكار اليومية',
    sectionLabelEn: 'Daily Athkar List',
    titleAr: 'قائمة الأذكار اليومية والأوراد الأساسية',
    titleEn: 'Daily Athkar Categories & Counters',
    captionAr:
      'أذكار الصباح (0/25)، المساء (0/26)، الاستيقاظ من النوم (0/7)، النوم (0/17)، بعد الصلاة (0/15)، وأذكار الصلاة والتراويح والوتر (0/13).',
    captionEn:
      'Organized lists with progress counters for morning, evening, waking up, sleep, post-prayer, and Taraweeh/Witr remembrance.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.dailyAthkarList,
    verified: true,
  },
  {
    id: 'shot-morning-reader',
    category: 'adhkar',
    sectionLabelAr: 'قارئ الأذكار',
    sectionLabelEn: 'Athkar Reader',
    titleAr: 'قارئ أذكار الصباح المباركة',
    titleEn: 'Morning Athkar Reading Mode',
    captionAr:
      'عرض الذكر المأثور الصحيح بخط واضح مريح للعين (1 من 25)، مع عدّاد تكرار دائري، ميزة الانتقال التلقائي، ونسخ ومشاركة الذكر.',
    captionEn:
      'Clean reading view for authentic morning Adhkar (1 of 25) with circular tap counter, auto-advance toggle, copy, and share.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.morningAthkarReader,
    verified: true,
  },
  {
    id: 'shot-duas',
    category: 'adhkar',
    sectionLabelAr: 'مكتبة الأدعية',
    sectionLabelEn: 'Duas Library',
    titleAr: 'الأدعية المأثورة المصنّفة',
    titleEn: 'Categorized Supplications (Duas)',
    captionAr:
      'أدعية القرآن الكريم (12)، الأدعية النبوية (10)، الاستغفار والتوبة (7)، تفريج الهم والكرب (10)، الرزق والتوفيق (8)، الحفظ والوقاية (8)، وأدعية الصباح والمساء.',
    captionEn:
      'Curated collections of Quranic, Prophetic, forgiveness, relief, sustenance, protection, and daily morning/evening duas.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.duasLibrary,
    verified: true,
  },
  {
    id: 'shot-misbaha',
    category: 'adhkar',
    sectionLabelAr: 'المسبحة',
    sectionLabelEn: 'Digital Misbaha',
    titleAr: 'المسبحة الإلكترونية التفاعلية',
    titleEn: 'Interactive Electronic Tasbih',
    captionAr:
      'سبحة الحلقات بتصميم زمرد الفردوس وحبات تفاعلية، تعرض الجولة الحالية، نسبة الإنجاز، الإجمالي الكلي، والهدف اليومي (33) مع خيارات الصوت والاهتزاز.',
    captionEn:
      'Emerald ring bead counter tracking current round, completion percentage, total count, and target (33) with sound and haptic toggles.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.digitalMisbaha,
    verified: true,
  },

  // ── 4. الخشوع والمواقيت ورمضان (3) ──
  {
    id: 'shot-khushu',
    category: 'worship',
    sectionLabelAr: 'الخشوع والسكينة',
    sectionLabelEn: 'Khushu Sanctuary',
    titleAr: 'محراب الخشوع والسكينة (9 مشاهد حيّة)',
    titleEn: 'Khushu & Serenity Sanctuary (9 Live Scenes)',
    captionAr:
      'واحة الصفاء والتنفس، آيات السكينة، أدعية تفريج الهم، وأذكار الخشوع مع معاينة «نافذة المطر الدافئة» ووضع الأجواء الواقعية بـ 9 مشاهد حيّة وأصوات طبيعية.',
    captionEn:
      'Serenity sanctuary featuring breathing oasis, tranquility verses, ambient soundscapes like Warm Rain Window, and 9 live scenes.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.khushuSanctuary,
    verified: true,
  },
  {
    id: 'shot-prayer',
    category: 'worship',
    sectionLabelAr: 'المواقيت والأذان',
    sectionLabelEn: 'Prayer Times & Adhan',
    titleAr: 'مواقيت الصلاة والأذان وطريقة الحساب',
    titleEn: 'Prayer Times, Adhan & Calculation',
    captionAr:
      'بداية وقت الضحى وصلاة الأوابين ومنتصف الليل الشرعي والثلث الأخير (القيام)، مشغل الأذان الأول (02:11)، اختيار الموقع بـ GPS أو المدينة، وطريقة أم القرى.',
    captionEn:
      'Shows Duha, Awwabin, Islamic midnight, last third of the night, first Adhan player (02:11), GPS/city picker, and Umm Al-Qura calculation.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.prayerTimesAndAdhan,
    verified: true,
  },
  {
    id: 'shot-ramadan',
    category: 'worship',
    sectionLabelAr: 'ركن رمضان',
    sectionLabelEn: 'Ramadan Corner',
    titleAr: 'ركن رمضان المبارك',
    titleEn: 'Blessed Ramadan Corner',
    captionAr:
      'العد التنازلي لرمضان ١٤٤٨ هـ، عداد الإفطار والسحور والفجر، جدول مواقيت الصلاة، و«ملخصك الرمضاني اللطيف» لمتابعة عبادة اليوم والختمة (من 30 جزءاً) والتراويح.',
    captionEn:
      'Ramadan 1448 countdown, Iftar/Suhoor timers, prayer timetable, and a gentle summary tracking daily worship, Khatma (0/30), and Taraweeh.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.ramadanCorner,
    verified: true,
  },

  // ── 5. التنبيهات والتخصيص والإصدار (6) ──
  {
    id: 'shot-audio-alerts',
    category: 'system',
    sectionLabelAr: 'تنبيهات صوتية',
    sectionLabelEn: 'Quran Audio Alerts',
    titleAr: 'التنبيهات الصوتية بالقرآن الكريم',
    titleEn: 'Quran Audio Alerts & Reciters',
    captionAr:
      'تنبيهات بآيات قرآنية بصوت الشيخ مشاري راشد العفاسي (34/34 آية جاهزة محلياً دون إنترنت)، خيارات القرّاء، تجربة الصوت والإشعار، وشبكة إشعارات الأذكار الكبرى.',
    captionEn:
      'Offline-ready Quran audio alerts by Sheikh Mishary Alafasy (34/34 verses bundled), reciter options, sound preview, and smart Adhkar alert grid.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.audioQuranAlerts,
    verified: true,
  },
  {
    id: 'shot-quran-reminders',
    category: 'system',
    sectionLabelAr: 'تذكيرات يومية',
    sectionLabelEn: 'Daily Reminders',
    titleAr: 'تذكيرات القرآن والرسائل والعشر الأواخر',
    titleEn: 'Daily Quran & Ramadan Reminders',
    captionAr:
      'تذكير ورد القرآن اليومي (16:00) والرسالة الرمضانية اليومية (09:00) مع آيات مخصصة وإمكانية الاستماع للتلاوة الصوتية وتعديل التوقيت والتجربة.',
    captionEn:
      'Customizable daily Quran reading and Ramadan message reminders paired with verse previews and audio playback.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.dailyQuranReminders,
    verified: true,
  },
  {
    id: 'shot-iftar-alerts',
    category: 'system',
    sectionLabelAr: 'الإفطار والسحور',
    sectionLabelEn: 'Iftar & Suhoor Alerts',
    titleAr: 'تنبيهات الإفطار والسحور المربوطة بالمواقيت',
    titleEn: 'Astronomical Iftar & Suhoor Alerts',
    captionAr:
      'تنبيه الإفطار عند أذان المغرب وتنبيه السحور المبارك قبل الفجر بـ 45 دقيقة، معززة بالآيات القرآنية مع إمكانية تعديل التوقيت والتجربة.',
    captionEn:
      'Iftar alert at Maghrib and Suhoor alert 45 minutes before Fajr, linked to local astronomical times and paired with Quranic verses.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.iftarSuhoorAlerts,
    verified: true,
  },
  {
    id: 'shot-more-menu',
    category: 'system',
    sectionLabelAr: 'المزيد والأقسام',
    sectionLabelEn: 'More Sections',
    titleAr: 'قائمة المزيد والأركان المساندة',
    titleEn: 'More Worship Sections Menu',
    captionAr:
      'الوصول إلى القرآن وخطط الختمة، وضع الخشوع والسكينة، ركن يوم الجمعة وسورة الكهف، ركن قيام الليل والتهجد، أذكار النوم وسورة الملك، وسجل الإنجاز والإحصائيات.',
    captionEn:
      'Quick menu for Quran Khatma plans, Khushu mode, Friday & Surah Al-Kahf corner, Qiyam al-Layl, sleep Adhkar & Al-Mulk, and progress log.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.moreSectionsMenu,
    verified: true,
  },
  {
    id: 'shot-themes',
    category: 'system',
    sectionLabelAr: 'تخصيص السمات',
    sectionLabelEn: 'Themes & Modes',
    titleAr: 'تخصيص وِرد والسمات البصرية',
    titleEn: 'Theme Customization & Lighting',
    captionAr:
      'معاينة شاملة للتطبيق مع وضع الإضاءة (تلقائي، نهاري مشرق، ليلي هادئ) ولوحات الألوان المتكاملة مثل الزمرد الزاهي والياقوت الأزرق.',
    captionEn:
      'Live theme preview with Auto/Light/Dark modes and curated palettes including Vivid Emerald and Royal Sapphire.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.themesCustomization,
    verified: true,
  },
  {
    id: 'shot-about',
    category: 'system',
    sectionLabelAr: 'عن التطبيق',
    sectionLabelEn: 'About WIRD',
    titleAr: 'شاشة عن وِرد — الإصدار 4.0 (Build 4)',
    titleEn: 'About WIRD — Version 4.0 (Build 4)',
    captionAr:
      'الهوية الرسمية لتطبيق وِرد | WIRD من Family Apps، الإصدار 4.0 (v4)، أخبار التحديث، الخصوصية والشروط، ورسالة فريق المنظومة.',
    captionEn:
      'Official About screen featuring WIRD v4.0 (Build 4), update news, privacy terms, and platform message.',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.aboutWird,
    verified: true,
  },
];

export interface WirdPromoCardSlot {
  id: string;
  variant: 'wide' | 'square' | 'compact' | 'horizontal';
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  ctaLabelAr: string;
  ctaLabelEn: string;
  targetRoute: WirdSubRoute;
  recommendedSize: string;
  imageUrl: string | null;
}

/**
 * Internal promotional & announcement slots.
 */
export const WIRD_MAIN_BANNER_SLOT: WirdPromoCardSlot = {
  id: 'promo-main-banner',
  variant: 'wide',
  titleAr: 'رفيق منظَّم لرمضان والأوراد اليومية',
  titleEn: 'Structured companion for Ramadan and daily worship',
  descriptionAr:
    'أوراد يومية مرتّبة، عدّاد للإفطار والسحور، ومتابعة واضحة للختمة والتراويح ضمن واجهة عربية مريحة للقراءة.',
  descriptionEn:
    'Organized daily remembrance, Iftar and Suhoor timers, and clear Khatma and Taraweeh tracking in a readable Arabic interface.',
  ctaLabelAr: 'استعراض التحديثات',
  ctaLabelEn: 'View Updates',
  targetRoute: 'updates',
  recommendedSize: 'نص رسمي',
  imageUrl: null,
};

export const WIRD_AD_CARD_SLOTS: WirdPromoCardSlot[] = [
  {
    id: 'promo-card-wide',
    variant: 'wide',
    titleAr: 'مكتبة الأذكار اليومية والصوتية',
    titleEn: 'Daily & Audio Adhkar Library',
    descriptionAr:
      'تضم موسوعة من 203 ذكراً مأثوراً مع البحث الفوري، وتصنيفات الصباح والمساء وبعد الصلاة والنوم، واستماع للأذكار الصوتية.',
    descriptionEn:
      'Includes a searchable 203-entry encyclopedia, morning/evening/post-prayer/sleep groups, and audio Adhkar.',
    ctaLabelAr: 'استكشف قسم الأذكار',
    ctaLabelEn: 'Explore Features',
    targetRoute: 'features',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.adhkarLibrary,
  },
  {
    id: 'promo-card-square',
    variant: 'square',
    titleAr: 'ركن رمضان المبارك',
    titleEn: 'Blessed Ramadan Corner',
    descriptionAr:
      'عداد تنازلي لرمضان ١٤٤٨ هـ، مواقيت الإفطار والسحور والفجر، وملخص متابعة عبادة اليوم والختمة والتراويح.',
    descriptionEn:
      'Ramadan 1448 countdown, Iftar/Suhoor timers, and daily worship, Khatma, and Taraweeh tracking summary.',
    ctaLabelAr: 'معرض اللقطات',
    ctaLabelEn: 'View Gallery',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.ramadanCorner,
  },
  {
    id: 'promo-card-compact',
    variant: 'compact',
    titleAr: 'شاركنا تقييمك لتطبيق وِرد',
    titleEn: 'Share Your WIRD Rating',
    descriptionAr: 'قيّم تجربتك بالنجوم وأضف ملاحظاتك أو اقتراحاتك عبر صفحة التقييم المستقلة.',
    descriptionEn: 'Rate your experience and send suggestions via the dedicated WIRD rating page.',
    ctaLabelAr: 'تقييم التطبيق',
    ctaLabelEn: 'Rate App',
    targetRoute: 'rating',
    recommendedSize: 'بطاقة نصية',
    imageUrl: null,
  },
  {
    id: 'promo-card-horizontal',
    variant: 'horizontal',
    titleAr: 'مواقيت الصلاة والأذان وطريقة الحساب الشرعية',
    titleEn: 'Prayer Times, Adhan & Calculation',
    descriptionAr:
      'حساب فلكي دقيق مع وقت الضحى والأوابين ومنتصف الليل والثلث الأخير، مشغل الأذان الأول، وتحديد الموقع عبر GPS أو المدينة.',
    descriptionEn:
      'Precise astronomical times with Duha, midnight, last third of the night, Adhan player, and GPS/city selection.',
    ctaLabelAr: 'استعراض اللقطات',
    ctaLabelEn: 'Open Gallery',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.prayerTimesAndAdhan,
  },
];

export const WIRD_STRIP_SLOTS: WirdPromoCardSlot[] = [
  {
    id: 'strip-1',
    variant: 'horizontal',
    titleAr: 'الواجهة الرئيسية اليومية',
    titleEn: 'Daily Home Dashboard',
    descriptionAr: 'تحية الصباح، التاريخ الهجري، الصلاة القادمة، وشريط الصلوات الخمس.',
    descriptionEn: 'Morning greeting, Hijri date, next prayer, and daily prayer schedule.',
    ctaLabelAr: 'استكشاف',
    ctaLabelEn: 'Explore',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.homeDashboard,
  },
  {
    id: 'strip-2',
    variant: 'horizontal',
    titleAr: 'القرآن الكريم صوتياً ومشغل التلاوة',
    titleEn: 'Quran Audio & Live Player',
    descriptionAr: '114 سورة بأصوات 4 قرّاء ومزامنة دقيقة للآيات مع مؤقت النوم.',
    descriptionEn: '114 surahs from 4 reciters with live ayah sync and sleep timer.',
    ctaLabelAr: 'المعرض',
    ctaLabelEn: 'Gallery',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.quranAudioPlayer,
  },
  {
    id: 'strip-3',
    variant: 'horizontal',
    titleAr: 'محراب الخشوع والسكينة',
    titleEn: 'Khushu & Serenity Sanctuary',
    descriptionAr: '9 مشاهد واقعية حيّة وأصوات طبيعية مهدئة للتدبر والذكر.',
    descriptionEn: '9 live ambient scenes and calming sounds for stillness and reflection.',
    ctaLabelAr: 'التفاصيل',
    ctaLabelEn: 'Details',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.khushuSanctuary,
  },
  {
    id: 'strip-4',
    variant: 'horizontal',
    titleAr: 'المسبحة الإلكترونية التفاعلية',
    titleEn: 'Interactive Digital Misbaha',
    descriptionAr: 'سبحة الحلقات بتصميم زمرد الفردوس وإحصاء الجولات والإنجاز.',
    descriptionEn: 'Interactive emerald bead counter with rounds and progress tracking.',
    ctaLabelAr: 'عرض المعرض',
    ctaLabelEn: 'Gallery',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.digitalMisbaha,
  },
  {
    id: 'strip-5',
    variant: 'horizontal',
    titleAr: 'ركن رمضان المبارك ١٤٤٨ هـ',
    titleEn: 'Ramadan 1448 Corner',
    descriptionAr: 'عدّاد الإفطار والسحور، وملخص متابعة الختمة والتراويح.',
    descriptionEn: 'Iftar & Suhoor timers with Khatma and Taraweeh progress summary.',
    ctaLabelAr: 'عرض المعرض',
    ctaLabelEn: 'Gallery',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.ramadanCorner,
  },
  {
    id: 'strip-6',
    variant: 'horizontal',
    titleAr: 'تخصيص وِرد والسمات',
    titleEn: 'WIRD Themes & Modes',
    descriptionAr: 'لوحات الزمرد الزاهي والياقوت الأزرق وأوضاع النهار والليل.',
    descriptionEn: 'Vivid Emerald and Royal Sapphire palettes with light and dark modes.',
    ctaLabelAr: 'المعرض',
    ctaLabelEn: 'Gallery',
    targetRoute: 'screenshots',
    recommendedSize: 'لقطة رسمية',
    imageUrl: WIRD_VERIFIED_ASSETS.themesCustomization,
  },
];

export interface WirdPlusBenefit {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  freeIncluded: boolean;
  plusIncluded: boolean;
  statusNoteAr?: string;
  statusNoteEn?: string;
}

export const WIRD_PLUS_COMPARISON: WirdPlusBenefit[] = [
  {
    titleAr: 'القرآن الكريم والأذكار اليومية',
    titleEn: 'Holy Quran & Daily Adhkar',
    descriptionAr: 'الوظائف الأساسية للعبادات اليومية تبقى متاحة مجاناً دائماً.',
    descriptionEn: 'Core worship and remembrance tools remain permanently free.',
    freeIncluded: true,
    plusIncluded: true,
  },
  {
    titleAr: 'مواقيت الصلاة واتجاه القبلة والأدعية',
    titleEn: 'Prayer Times, Qibla & Duas',
    descriptionAr: 'الوصول الكامل لأدوات العبادة الأساسية دون قيود اشتراك.',
    descriptionEn: 'Full access to essential daily worship tools with no subscription lock.',
    freeIncluded: true,
    plusIncluded: true,
  },
  {
    titleAr: 'خيارات تخصيص إضافية',
    titleEn: 'Extended Customization',
    descriptionAr: 'مقترح ضمن المزايا الإضافية (قيد الاعتماد والتنفيذ).',
    descriptionEn: 'Proposed extra benefit (pending final approval and release).',
    freeIncluded: false,
    plusIncluded: true,
    statusNoteAr: 'مقترح',
    statusNoteEn: 'Proposed',
  },
  {
    titleAr: 'ثيمات وألوان إضافية',
    titleEn: 'Additional Themes & Palettes',
    descriptionAr: 'مجموعات لونية هادئة إضافية مع الحفاظ على هوية وِرد.',
    descriptionEn: 'Extra serene theme palettes aligned with the WIRD identity.',
    freeIncluded: false,
    plusIncluded: true,
    statusNoteAr: 'مقترح',
    statusNoteEn: 'Proposed',
  },
  {
    titleAr: 'إحصائيات متابعة شخصية',
    titleEn: 'Personal Progress Insights',
    descriptionAr: 'أدوات متابعة شخصية هادئة لتنظيم الأوراد والعادات اليومية.',
    descriptionEn: 'Calm personal summaries for tracking daily remembrance habits.',
    freeIncluded: false,
    plusIncluded: true,
    statusNoteAr: 'مقترح',
    statusNoteEn: 'Proposed',
  },
  {
    titleAr: 'أدوات تنظيم إضافية',
    titleEn: 'Extra Organization Tools',
    descriptionAr: 'خيارات حفظ وترتيب متقدمة للأوراد والقوائم الشخصية.',
    descriptionEn: 'Expanded organization tools for custom lists and routines.',
    freeIncluded: false,
    plusIncluded: true,
    statusNoteAr: 'مقترح',
    statusNoteEn: 'Proposed',
  },
  {
    titleAr: 'تجربة خالية من الإعلانات (إن وُجدت)',
    titleEn: 'Ad-Free Experience (if applicable)',
    descriptionAr: 'في حال تضمن الإصدار مستقبلاً أي إعلانات، ستكون Plus خالية منها.',
    descriptionEn: 'If any release includes ads, WIRD Plus will provide an ad-free mode.',
    freeIncluded: false,
    plusIncluded: true,
    statusNoteAr: 'مشروط',
    statusNoteEn: 'Conditional',
  },
];

export const WIRD_PLUS_FAQ: { qAr: string; aAr: string; qEn: string; aEn: string }[] = [
  {
    qAr: 'هل ستبقى وظائف العبادة الأساسية مجانية؟',
    aAr: 'نعم، تبقى تلاوة القرآن الكريم والأذكار اليومية ومواقيت الصلاة واتجاه القبلة والأدعية الأساسية متاحة مجاناً للجميع.',
    qEn: 'Will core worship tools stay free?',
    aEn: 'Yes. Quran reading, daily Adhkar, prayer times, Qibla direction, and core supplications remain permanently free.',
  },
  {
    qAr: 'هل تم اعتماد سعر أو نظام اشتراك لـ WIRD Plus الآن؟',
    aAr: 'لا، لا يوجد حالياً نظام دفع أو سعر معتمد منشور. هذه الصفحة جاهزة للربط بنظام اشتراكات حقيقي وآمن فور اعتماده رسمياً.',
    qEn: 'Is pricing or billing active for WIRD Plus yet?',
    aEn: 'No. There is currently no active checkout or approved price. This page is prepared for secure subscription integration once officially finalized.',
  },
  {
    qAr: 'هل المزايا الإضافية المذكورة متوفرة بالكامل الآن؟',
    aAr: 'المزايا الموضّحة كـ «مقترح» تمثل تصوّراً قابلاً للتطوير والاعتماد التدريجي، ولن يُعلن عن تفعيل أي ميزة إلا بعد تنفيذها فعلياً داخل التطبيق.',
    qEn: 'Are all listed Plus perks live today?',
    aEn: 'Items marked as proposed represent planned ideas subject to final approval and implementation before being advertised as live.',
  },
];

export const WIRD_SUPPORT_CATEGORIES = [
  { id: 'app_issue', labelAr: 'مشكلة في التطبيق', labelEn: 'App Issue' },
  { id: 'quran_audio', labelAr: 'مشكلة في القرآن أو الصوتيات', labelEn: 'Quran or Audio Issue' },
  { id: 'prayer_times', labelAr: 'مشكلة في مواقيت الصلاة', labelEn: 'Prayer Times Issue' },
  { id: 'suggestion', labelAr: 'اقتراح تطوير', labelEn: 'Feature Suggestion' },
  { id: 'plus_inquiry', labelAr: 'استفسار حول WIRD Plus', labelEn: 'WIRD Plus Inquiry' },
  { id: 'update_download', labelAr: 'مشكلة في التحديث أو التحميل', labelEn: 'Update or Download Issue' },
] as const;

export const WIRD_SUPPORT_FAQ: { qAr: string; aAr: string; qEn: string; aEn: string }[] = [
  {
    qAr: 'كيف أتحقق من أحدث إصدار رسمي لتطبيق وِرد؟',
    aAr: 'يمكنك مراجعة صفحة «أخبار وتحديثات WIRD» أو صفحة «تحميل WIRD» للاطلاع على رقم الإصدار وتاريخ النشر الفعلي المرتبط بملف التحديث الرسمي.',
    qEn: 'How can I check the latest official WIRD release?',
    aEn: 'Visit the WIRD Updates or Download page to view the live version number and release date synced from the official update manifest.',
  },
  {
    qAr: 'هل يتوفر وِرد على متجر Google Play؟',
    aAr: 'تم تجهيز صفحة التحميل لدعم رابط Google Play مستقبلاً بمجرد نشر التطبيق رسمياً على المتجر، مع بقاء هذا المقر الرسمي قناة دائمة للتطبيق.',
    qEn: 'Is WIRD available on Google Play yet?',
    aEn: 'The download page is structured to display a Google Play link once officially published, while this website remains a permanent official hub.',
  },
  {
    qAr: 'ماذا أفعل إذا واجهت مشكلة في مواقيت الصلاة أو الصوتيات؟',
    aAr: 'أرسل تفاصيل المشكلة عبر نموذج الدعم أعلاه مع تحديد نوعها ورقم الإصدار الظاهر في تطبيقك حتى تتم مراجعتها بدقة.',
    qEn: 'What should I do if I run into a prayer time or audio issue?',
    aEn: 'Submit the issue using the support form above, selecting the category and adding your app version so it can be investigated accurately.',
  },
  {
    qAr: 'هل تُعرض تقييمات المستخدمين مباشرة بعد إرسالها؟',
    aAr: 'لا، تُراجَع الآراء والتقييمات أولاً قبل نشرها على صفحة «ماذا يقول مستخدمو WIRD؟» لضمان الأصالة وحجب أي محتوى غير مناسب.',
    qEn: 'Are user reviews published immediately after submission?',
    aEn: 'No. Every review undergoes moderation before appearing on the public reviews page to ensure authenticity and appropriateness.',
  },
];

export const WIRD_PRIVACY_SECTIONS: {
  id: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
}[] = [
  {
    id: 'data-collected',
    titleAr: '1. البيانات التي يجمعها التطبيق فعلياً',
    titleEn: '1. Data Actually Collected',
    bodyAr:
      'يُحدَّث هذا القسم بالنص القانوني الرسمي المعتمد ليوضّح بدقة البيانات التي يتعامل معها تطبيق وِرد وموقعه الرسمي دون افتراض أو إدراج ممارسات غير منفذة.',
    bodyEn:
      'This section is prepared for the final reviewed legal policy detailing the exact data processed by WIRD and its website, without assuming unverified practices.',
  },
  {
    id: 'data-usage',
    titleAr: '2. كيفية استخدام البيانات',
    titleEn: '2. How Data Is Used',
    bodyAr:
      'سيوضّح النص النهائي أغراض معالجة أي بيانات اختيارية (مثل رسائل الدعم والتواصل أو إعدادات التفضيلات) بوضوح وشفافية كاملة.',
    bodyEn:
      'The final policy will clearly describe how any optional data (such as support messages or user preferences) is used.',
  },
  {
    id: 'storage-processing',
    titleAr: '3. التخزين والمعالجة',
    titleEn: '3. Storage & Processing',
    bodyAr:
      'يُدرج هنا تفاصيل مكان ومدة الاحتفاظ بالبيانات سواء محلياً على جهاز المستخدم أو عبر الخدمات السحابية المعتمدة للموقع عند استخدام نماذج التواصل.',
    bodyEn:
      'This section will document local on-device storage details and any approved cloud storage durations for website support forms.',
  },
  {
    id: 'third-parties',
    titleAr: '4. الخدمات الخارجية المستخدمة',
    titleEn: '4. Third-Party Services',
    bodyAr:
      'ستُذكر هنا قائمة دقيقة ومحدّثة بأي خدمات خارجية فعلية يستخدمها التطبيق أو الموقع (مثل استضافة الملفات أو قاعدة البيانات أو التحليلات المعتمدة) بعد المراجعة النهائية.',
    bodyEn:
      'An exact, up-to-date list of any third-party services actually used by the app or website will be published here after final review.',
  },
  {
    id: 'security',
    titleAr: '5. حماية المعلومات',
    titleEn: '5. Information Protection',
    bodyAr:
      'تُعتمد إجراءات الحماية المناسبة لحماية رسائل المستخدمين وبيانات الموقع، وسيُفصَّل نطاق الضمانات الفنية بعد اعتماد السياسة الرسمية.',
    bodyEn:
      'Appropriate safeguards are applied to protect user messages and site data, with final technical assurances documented upon policy approval.',
  },
  {
    id: 'user-rights',
    titleAr: '6. حقوق المستخدم',
    titleEn: '6. User Rights',
    bodyAr:
      'يُبيّن هذا القسم آلية طلب الاطلاع على البيانات الشخصية المرتبطة بالمراسلات أو تعديلها أو حذفها وفق السياسة المعتمدة.',
    bodyEn:
      'This section will outline how users can request access to, correction of, or deletion of personal information submitted through official channels.',
  },
  {
    id: 'privacy-contact',
    titleAr: '7. التواصل بشأن الخصوصية',
    titleEn: '7. Privacy Contact',
    bodyAr:
      'سيُدرج هنا البريد الرسمي أو قناة التواصل المخصصة لاستفسارات الخصوصية فور تزويدنا بها واعتمادها من المالك. وحتى ذلك الحين يمكنك استخدام نموذج مركز دعم WIRD.',
    bodyEn:
      'The official privacy contact address will be published here once provided by the owner. In the meantime, you may reach out via the WIRD Support Center form.',
  },
];

export const WIRD_SEO_META: Record<
  WirdSubRoute,
  { titleAr: string; titleEn: string; descAr: string; descEn: string }
> = {
  home: {
    titleAr: 'WIRD | وِرد — المقر الرقمي الرسمي',
    titleEn: 'WIRD — Official Digital Headquarters',
    descAr: 'المقر الرقمي الرسمي لتطبيق WIRD | وِرد من Family Apps — القرآن الكريم، التلاوات، مواقيت الصلاة، القبلة، الأذكار اليومية والمزيد.',
    descEn: 'The official digital headquarters for WIRD by Family Apps — Quran, recitations, prayer times, Qibla, daily Adhkar, and calm daily worship.',
  },
  features: {
    titleAr: 'المميزات — WIRD | وِرد',
    titleEn: 'Features — WIRD',
    descAr: 'تعرّف على مميزات تطبيق WIRD | وِرد من القرآن والتلاوات ومواقيت الصلاة إلى الأذكار والمسبحة والخشوع وركن رمضان.',
    descEn: 'Explore WIRD features from Quran and audio recitations to prayer times, daily Adhkar, tasbih, Khushu, and Ramadan corner.',
  },
  screenshots: {
    titleAr: 'لقطات التطبيق — WIRD | وِرد',
    titleEn: 'Screenshots — WIRD',
    descAr: 'المعرض الرسمي المنظّم لـ 21 لقطة حقيقية من واجهات تطبيق WIRD | وِرد.',
    descEn: 'The official organized gallery featuring 21 authentic WIRD interface screenshots.',
  },
  rating: {
    titleAr: 'تقييم WIRD — المقر الرسمي',
    titleEn: 'Rate WIRD — Official Hub',
    descAr: 'شارك تقييمك وملاحظاتك واقتراحاتك حول تجربة استخدام تطبيق WIRD | وِرد.',
    descEn: 'Share your star rating, feedback, and suggestions about your WIRD experience.',
  },
  reviews: {
    titleAr: 'ماذا يقول مستخدمو WIRD؟',
    titleEn: 'What WIRD Users Say',
    descAr: 'مساحة مخصصة لآراء وتجارب مستخدمي تطبيق WIRD | وِرد بعد المراجعة والتحقق.',
    descEn: 'A moderated space dedicated to verified feedback from WIRD users.',
  },
  updates: {
    titleAr: 'أخبار وتحديثات WIRD',
    titleEn: 'WIRD News & Updates',
    descAr: 'تابع أحدث إصدارات تطبيق WIRD | وِرد وسجل التغييرات والأخبار الرسمية.',
    descEn: 'Follow the latest official releases, changelogs, and news from WIRD.',
  },
  plus: {
    titleAr: 'WIRD Plus — تجربة إضافية راقية',
    titleEn: 'WIRD Plus — Refined Extras',
    descAr: 'تعرّف على صفحة WIRD Plus ومقارنة المزايا مع بقاء أدوات العبادة الأساسية مجانية.',
    descEn: 'Learn about WIRD Plus and compare planned extras while core worship tools remain free.',
  },
  support: {
    titleAr: 'مركز دعم WIRD',
    titleEn: 'WIRD Support Center',
    descAr: 'أرسل مشكلة تقنية أو اقتراحاً وتصفّح الأسئلة الشائعة لتطبيق WIRD | وِرد.',
    descEn: 'Report an issue, send a suggestion, or browse FAQs inside the WIRD Support Center.',
  },
  download: {
    titleAr: 'تحميل WIRD — الإصدار الرسمي',
    titleEn: 'Download WIRD — Official Release',
    descAr: 'صفحة التحميل الرسمية لتطبيق WIRD | وِرد لنظام أندرويد مع تجهيز دعم Google Play مستقبلاً.',
    descEn: 'Official download page for WIRD on Android with future Google Play readiness.',
  },
  privacy: {
    titleAr: 'سياسة الخصوصية — WIRD | وِرد',
    titleEn: 'Privacy Policy — WIRD',
    descAr: 'سياسة الخصوصية الرسمية المخصّصة لتطبيق WIRD | وِرد وموقعه الرسمي.',
    descEn: 'The dedicated privacy policy page for WIRD and its official website.',
  },
  'not-found': {
    titleAr: 'الصفحة غير موجودة — WIRD | وِرد',
    titleEn: 'Page Not Found — WIRD',
    descAr: 'الصفحة المطلوبة غير متوفرة داخل مقر WIRD الرقمي.',
    descEn: 'The requested page could not be found inside the WIRD hub.',
  },
};
