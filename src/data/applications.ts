import type { ApplicationItem, DisciplineNode, SponsorshipConfig } from '../types/ecosystem';

/**
 * Legacy experimental entry IDs removed during the Family Apps ecosystem transformation.
 * Used to prevent stale demo docs in Firestore from appearing alongside authentic products.
 */
export const LEGACY_EXPERIMENTAL_IDS: ReadonlySet<string> = new Set([
  'mizan-notes',
  'wqt-rhythm',
  'qalam-grid',
  'madar-lab',
  'nard-logic',
  'sukun-journal',
]);

/**
 * Authentic Family Apps product catalog.
 * Installation destinations (`downloadUrl`) remain `null` until official verified
 * release packages are linked (such as Modern Calculator's Android APK).
 */
export const APPLICATIONS_CATALOG: ApplicationItem[] = [
  {
    id: 'wird',
    slug: 'wird',
    name: { en: 'WIRD', ar: 'وِرد' },
    tagline: {
      en: 'Holy Quran, live recitations, prayer times, 203+ daily remembrance entries, Khushu sanctuary, and Ramadan 1448 hub',
      ar: 'القرآن الكريم والتلاوة الحية، مواقيت الصلاة والأذان، موسوعة 203 ذكراً، محراب الخشوع، وركن رمضان ١٤٤٨ هـ',
    },
    description: {
      en: 'WIRD v4.0 is a comprehensive, serene Islamic companion featuring the full 114-surah Holy Quran with 4 reciters and live ayah sync, precise astronomical prayer times and Qibla, 203 authentic remembrance (Adhkar) entries with audio, interactive electronic tasbih, a 9-scene Khushu sanctuary, smart Quran audio alerts, and a dedicated Ramadan 1448 corner.',
      ar: 'يجمع تطبيق وِرد (الإصدار 4.0) القرآن الكريم (114 سورة بأصوات 4 قرّاء ومزامنة حية للآيات)، مواقيت الصلاة الدقيقة والأذان والقبلة، موسوعة 203 ذكراً مأثوراً والأدعية، المسبحة الإلكترونية التفاعلية، محراب الخشوع بـ 9 مشاهد حيّة، التنبيهات الصوتية بالقرآن، وركن رمضان المبارك ١٤٤٨ هـ.',
    },
    category: 'lifestyle',
    status: 'published',
    platforms: ['android', 'ios'],
    features: {
      en: [
        '114-surah Holy Quran audio with 4 reciters, offline downloads, and live ayah sync',
        '203 searchable Adhkar entries, categorized duas, and interactive ring tasbih',
        'Khushu & Serenity Sanctuary with 9 live ambient scenes and soundscapes',
        'Astronomical prayer times (Umm Al-Qura), Adhan, Iftar/Suhoor alerts, and Ramadan 1448 corner',
      ],
      ar: [
        'القرآن الكريم صوتياً (114 سورة · 4 قرّاء) مع التحميل والمزامنة الحية للآيات',
        'موسوعة 203 ذكراً مأثوراً، الأدعية المصنّفة، والمسبحة الإلكترونية التفاعلية',
        'محراب الخشوع والسكينة بـ 9 مشاهد واقعية حيّة وأصوات طبيعية مهدئة',
        'مواقيت الصلاة (أم القرى)، الأذان، تنبيهات الإفطار والسحور، وركن رمضان ١٤٤٨ هـ',
      ],
    },
    implementedCapabilities: {
      en: [
        'Full Quran audio hub & synced player with sleep timer and text sizing',
        'Offline-ready Quran audio alerts (34/34 verses bundled) and custom themes',
      ],
      ar: [
        'مشغل تلاوة حي بمزامنة الآيات ومؤقت النوم والتحكم بحجم الخط',
        'تنبيهات صوتية بالقرآن جاهزة دون إنترنت (34/34 آية) وتخصيص السمات والألوان',
      ],
    },
    plannedCapabilities: {
      en: [
        'Optional quiet local reminder schedules per remembrance window',
        'Expanded personal bookmarking across custom wird collections',
      ],
      ar: [
        'تنبيهات محلية هادئة وقابلة للتخصيص حسب أوقات الأذكار',
        'توسيع قوائم الحفظ والمفضلة للأوراد الشخصية',
      ],
    },
    previewMode: 'notes',
    imageUrl: '',
    imageAlt: {
      en: 'Official screenshot of the WIRD home interface',
      ar: 'لقطة رسمية من الواجهة الرئيسية لتطبيق وِرد',
    },
    downloadUrl: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk',
    isSampleEntry: false,
    featured: true,
    accentTone: 'emerald',
    installLabel: { en: 'Download APK · WIRD', ar: 'تحميل تطبيق وِرد (APK)' },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#174D38',
      surfaceHex: '#F7F3E9',
      accentHex: '#C6A96A',
    },
    intendedAudience: {
      en: 'Individuals seeking calm morning and evening remembrance routines',
      ar: 'الأفراد الباحثون عن روتين يومي هادئ للأذكار والأوراد',
    },
  },
  {
    id: 'motivation-dose',
    slug: 'motivation-dose',
    name: { en: 'Motivation Dose', ar: 'جرعة تحفيز' },
    tagline: {
      en: "A calm, personalized daily encouragement space shaped around today's mood, 40 reads, and 7 gentle challenges",
      ar: 'مساحة إنسانية هادئة ليومك — تتكيّف مع شعورك وتضم 40 مادة ملهمة و7 تحديات بسيطة بدون ضغط',
    },
    description: {
      en: "Motivation Dose (Jar'ah) welcomes you by name, adapts its linguistic address form (masculine, feminine, or neutral), checks in across 9 everyday feelings, and pairs concise uplifting doses with stories, interactive questions, and a peaceful Discover library.",
      ar: 'يرحّب بك تطبيق «جرعة تحفيز — Jar’ah» باسمك ويخاطبك بالصيغة اللغوية التي تفضلها، ليمنحك جرعة أمل وهدوء تبدأ بفهم شعورك اليوم من بين 9 حالات، مع مكتبة تضم 40 مادة ملهمة و7 تحديات عملية بسيطة دون مبالغات أو إزعاج.',
    },
    category: 'lifestyle',
    status: 'published',
    platforms: ['android', 'ios'],
    features: {
      en: [
        'Personal greeting with chosen name, preferred address tone, and custom topic focus',
        'How Do You Feel Today? mood check-in across 9 states alongside Today’s Dose',
        'Discover quiet library featuring 40 curated passages, interactive questions, and 7 practical challenges',
      ],
      ar: [
        'تخصيص الاسم وصيغة الخطاب (المذكّر، المؤنّث، أو المحايدة) واهتماماتك الشخصية',
        'اختيار شعورك الحالي من 9 حالات يومية مع بطاقة «جرعة اليوم» الموجهة لوضعك',
        'مكتبة «اكتشف» الهادئة التي تضم 40 مادة ملهمة، قصصاً قصيرة، أسئلة تفاعلية، و7 تحديات بسيطة',
      ],
    },
    implementedCapabilities: {
      en: [
        '4-step personalization onboarding, no-repeat cadence slider, and saved library',
        '100% local privacy with instant one-tap clearing of local data',
      ],
      ar: [
        'إعداد شخصي متكامل مع التحكم بطول النصوص، تضمين القصص، وفترة عدم التكرار',
        'خصوصية محلية تامة على جهازك مع إمكانية حذف جميع البيانات المحلية بلمسة واحدة',
      ],
    },
    plannedCapabilities: {
      en: [
        'Additional themed discovery collections and shareable quote cards',
      ],
      ar: [
        'مجموعات اكتشاف إضافية وبطاقات مشاركة مهيّأة للرسائل',
      ],
    },
    previewMode: 'solar',
    imageUrl: '',
    imageAlt: {
      en: "Official home mood check-in screen for Motivation Dose (Jar'ah)",
      ar: 'لقطة رسمية من الواجهة الرئيسية لتطبيق جرعة تحفيز (Jar’ah)',
    },
    mediaImages: [
      {
        url: '/assets/aistudio/Screenshot_________-_________37291dd4.jpg',
        captionAr: 'الرئيسية: جرعة اليوم واختيار «كيف تشعر اليوم؟» من بين 9 حالات',
        captionEn: 'Home Screen: Today’s Dose and 9-state emotional check-in grid',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________e12ab31b.jpg',
        captionAr: 'شاشة البداية الهادئة: لأن كل إنسان يستحق جرعة من الأمل',
        captionEn: 'Splash Screen: Warm ivory identity for Jar’ah by Family Apps',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________bf310ba0.jpg',
        captionAr: 'اكتشف: 40 مادة ملهمة و7 تحديات بسيطة قابلة للمتابعة خطوة بخطوة',
        captionEn: 'Discover Hub: 40 calming reads and 7 actionable step-by-step challenges',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________d326dca3.jpg',
        captionAr: 'خطوة التعارف (1/4): تحديد الاسم أو اللقب المحبّب للترحيب الدافئ',
        captionEn: 'Onboarding Step 1/4: Choosing your preferred name for warm greetings',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________0c9240f6.jpg',
        captionAr: 'خطوة التعارف (2/4): اختيار صيغة الخطاب (المذكّر، المؤنّث، أو المحايدة)',
        captionEn: 'Onboarding Step 2/4: Selecting masculine, feminine, or neutral address form',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________747dd87f.jpg',
        captionAr: 'خطوة التعارف (4/4): اختيار اهتماماتك مثل تطوير الذات وتنظيم الوقت',
        captionEn: 'Onboarding Step 4/4: Tailoring topic preferences and reading focus',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________1b1899cb.jpg',
        captionAr: 'الإعدادات: تخصيص القصص الملهمة والأسئلة التفاعلية وفترة عدم التكرار',
        captionEn: 'Settings: Customize story cards, interactive prompts, length, and no-repeat gap',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________5e13cffd.jpg',
        captionAr: 'حول تطبيق جرعة: الفلسفة الإنسانية الهادئة وبناء التجربة',
        captionEn: 'About Jar’ah: Philosophy and human-centered design mission',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_________e53e671b.jpg',
        captionAr: 'عن التطبيق: رسالة المطوّر Mohammed Elsir وخيارات الخصوصية المحلية',
        captionEn: 'Developer Note & Privacy controls by Mohammed Elsir · Family Apps',
      },
    ],
    downloadUrl:
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/%D8%AC%D8%B1%D8%B9%D8%A9%20%D8%AA%D8%AD%D9%81%D9%8A%D8%B2%20.apk',
    versionLabel: 'v1.3 · Android APK',
    isSampleEntry: false,
    featured: true,
    accentTone: 'gold',
    installLabel: { en: 'Download APK · Motivation Dose', ar: 'تحميل جرعة تحفيز (APK)' },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#9A7228',
      surfaceHex: '#FBF7EE',
      accentHex: '#174D38',
    },
    intendedAudience: {
      en: 'Readers looking for concise daily encouragement, mood reflection, and saved passages',
      ar: 'القراء الباحثون عن مساحة هادئة للتشجيع اليومي ومتابعة الجرعات والمفضلة',
    },
  },
  {
    id: 'my-stories',
    slug: 'my-stories',
    name: { en: 'My Stories', ar: 'قصصي — My Stories' },
    tagline: {
      en: 'Clean status organizer & local archiver for WhatsApp and WhatsApp Business with OLED dark mode',
      ar: 'تطبيق عملي لحفظ حالات واتساب وواتساب للأعمال محلياً بواجهة تدعم OLED الأسود النقي والعربية والإنجليزية',
    },
    description: {
      en: 'My Stories lets you link WhatsApp and WhatsApp Business status directories cleanly, monitor saved photo/video counts and total size, switch between Light, Pure Black OLED Dark, and System themes, and store media offline in dedicated Pictures/My Stories & Movies/My Stories folders.',
      ar: 'يتيح تطبيق My Stories ربط مجلدات واتساب وواتساب للأعمال محلياً، واستعراض الصور ومقاطع الفيديو المحفوظة مع إحصائيات العدد والحجم، ودعم كامل للوضع الفاتح والوضع الداكن OLED (أسود نقي) واللغتين العربية والإنجليزية دون أي إعلانات أو خوادم سحابية.',
    },
    category: 'utility',
    status: 'published',
    platforms: ['android'],
    features: {
      en: [
        'Dual folder switcher supporting standard WhatsApp and WhatsApp Business statuses',
        'Saved library dashboard tracking photo count, video count, and total size',
        'Light, Pure Black OLED Dark, and System themes plus bilingual AR/EN toggle',
      ],
      ar: [
        'إدارة المصادر المزدوجة لحالات واتساب وواتساب للأعمال في واجهة واحدة',
        'لوحة «المحفوظات» بملخص عدد الصور والفيديوهات والحجم الإجمالي وفلاتر ذكية',
        'وضع داكن OLED أسود نقي، وضع فاتح، وتبديل فوري بين العربية والإنجليزية',
      ],
    },
    implementedCapabilities: {
      en: [
        'Organized local save directories (Pictures/My Stories & Movies/My Stories) with delete confirmation and save notifications',
        'Ad-free and 100% cloud-free local operation (V1.1 · 2026)',
      ],
      ar: [
        'حفظ منظم في مجلدات الصور والفيديو المحلية مع خيارات تأكيد الحذف وإشعار نجاح الحفظ',
        'تشغيل محلي خالٍ تماماً من الإعلانات أو الخوادم السحابية (الإصدار V1.1 · 2026)',
      ],
    },
    plannedCapabilities: {
      en: [
        'Batch selection controls for archiving multiple viewed statuses together',
      ],
      ar: [
        'خيارات تحديد متعدد لحفظ مجموعة حالات دفعة واحدة',
      ],
    },
    previewMode: 'tiles',
    imageUrl: '',
    imageAlt: {
      en: 'Official OLED home interface of My Stories showing WhatsApp & Business status linking',
      ar: 'لقطة رسمية من الواجهة الرئيسية لتطبيق My Stories بنمط OLED الداكن',
    },
    mediaImages: [
      {
        url: '/assets/aistudio/Screenshot_________-_______My_Stories_38def981.jpg',
        captionAr: 'الرئيسية: ربط مجلدات واتساب وواتساب للأعمال وإدارة صلاحية الوصول',
        captionEn: 'Home Screen: WhatsApp & Business source selectors and storage permission panel',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______My_Stories_24d09c66.jpg',
        captionAr: 'المحفوظات: عداد الصور والفيديوهات والحجم الإجمالي مع فلاتر الكل/الصور/الفيديو',
        captionEn: 'Saved Archive: Photo/video counters, total footprint, and quick media filters',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______My_Stories_def73881.jpg',
        captionAr: 'الإعدادات: المظهر الفاتح وOLED الأسود النقي وتبديل اللغة وإدارة المصادر',
        captionEn: 'Settings: Light/OLED Black Dark appearance, Arabic/English language, and source permissions',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______My_Stories_93ba7a96.jpg',
        captionAr: 'موقع الحفظ ومعلومات التطبيق: مسارات Pictures/My Stories وMovies/My Stories وإصدار V1.1',
        captionEn: 'Save Folders & About: Pictures/My Stories & Movies/My Stories directories and V1.1 badge',
      },
    ],
    downloadUrl: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/My%20Stories%20.apk',
    versionLabel: 'V1.1 · Android APK',
    isSampleEntry: false,
    featured: true,
    accentTone: 'emerald',
    installLabel: { en: 'Download APK · My Stories', ar: 'تحميل My Stories (APK)' },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#135D43',
      surfaceHex: '#F3F6F4',
      accentHex: '#C6A96A',
    },
    intendedAudience: {
      en: 'Android users organizing viewed WhatsApp & WhatsApp Business status media locally',
      ar: 'مستخدمو أندرويد الراغبون في حفظ وتنظيم حالات واتساب وواتساب للأعمال محلياً',
    },
  },
  {
    id: 'flash',
    slug: 'flash',
    name: { en: 'FLASH', ar: 'فلاش — FLASH' },
    tagline: {
      en: 'Clean. Renew. Launch — Live storage dial, RAM & thermal radar, 6 widgets, and guided Android cache flow',
      ar: 'نظّف. جدّد. انطلق — مقياس تخزين حي، رادار العتاد والذاكرة، 6 ويدجتات، ومحرك تنظيف تلقائي موجّه',
    },
    description: {
      en: 'FLASH (Clean. Renew. Launch) gives Android users honest, accurate visibility into real device storage, live RAM/Battery/Thermal health radar, top space-consuming User & System apps, 6 home screen widgets, and a guided auto-clean route that opens official Android storage settings safely without fake booster tricks or ad bloat.',
      ar: 'يجمع تطبيق فلاش (FLASH — نظّف. جدّد. انطلق.) بين الفحص الدقيق لمساحة التخزين والمقياس الدائري الحي، رادار العتاد والذاكرة (الرام والبطارية والحرارة)، فرز أكبر التطبيقات استهلاكاً، 6 ويدجتات فاخرة للشاشة الرئيسية، ومحرك تنظيف تلقائي يفتح إعدادات تخزين أندرويد الرسمية ويتحقق من مسح الذاكرة المؤقتة بأمان دون حيل وهمية.',
    },
    category: 'utility',
    status: 'published',
    platforms: ['android'],
    features: {
      en: [
        'Live circular storage overview dial showing exact used, free, and breakdown bar (Temp, Apps, System, Free)',
        'Hardware & Memory Radar (Health score, RAM %, Battery %, Thermal C°) plus 6 home screen widgets',
        'Apps Explorer separating User vs. System packages with Quick Select Top 5, Deep Scan, and zero-byte auto-skip',
      ],
      ar: [
        'نظرة عامة على التخزين بمقياس دائري دقيق وتوزيع المساحة الفعلي (المؤقتة، تطبيقاتك، النظام، المتاح)',
        'رادار العتاد والذاكرة الحي (الصحة، الرام، البطارية، الحرارة) مع 6 ويدجتات فاخرة للشاشة الرئيسية',
        'تبويب التطبيقات بفرز المستخدم والنظام، تحديد أكبر 5 تطبيقات، ومحرك مسار التنظيف التلقائي الموجّه',
      ],
    },
    implementedCapabilities: {
      en: [
        'Official Android APK v1.0 (Build 1 · Target API 36) with Electric Blue & Vibrant Emerald themes',
        'Guided auto-clean workflow navigating Android storage pages, auto-skipping 0-byte apps, with full AR/EN toggle',
      ],
      ar: [
        'الإصدار الرسمي v1.0 لأندرويد (بناء 1 · API 36) مع بصمتي الأزرق الكهربائي والزمردي النابض',
        'مسار تنظيف تلقائي موجّه يفتح صفحات التخزين الرسمية ويتخطى التطبيقات ذات 0 بايت دون رفع أي بيانات',
      ],
    },
    plannedCapabilities: {
      en: [
        'Additional custom home-widget themes and scheduled usage insights',
      ],
      ar: [
        'سمات إضافية للويدجتات وتقارير مقارنة اختيارية لاستهلاك الذاكرة المؤقتة',
      ],
    },
    previewMode: 'orbit',
    imageUrl: '',
    imageAlt: {
      en: 'Official home storage overview screenshot of FLASH showing the 81% circular storage dial',
      ar: 'لقطة رسمية من الواجهة الرئيسية لتطبيق فلاش (FLASH) ونظرة التخزين الدائرية',
    },
    mediaImages: [
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_3bd5c682.jpg',
        captionAr: 'الرئيسية: نظرة عامة على التخزين بمقياس دائري حي وتوزيع الإجمالي والمستخدم والمتاح',
        captionEn: 'Home Screen: Circular storage dial overview with total, used, and free memory breakdown',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_695f4238.jpg',
        captionAr: 'الرئيسية: رادار العتاد والذاكرة الحي (الرام والبطارية والحرارة) و٦ ويدجتات للشاشة',
        captionEn: 'Live Radar & Widgets: Storage breakdown bar, RAM/Battery/Thermal radar, and 6 home widgets',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_b9a36a0e.jpg',
        captionAr: 'الرئيسية: إحصائيات سريعة وقائمة أكبر التطبيقات استهلاكاً مع زر الفحص المباشر',
        captionEn: 'Quick Stats & Consumers: App counts, free space summary, and top space-consuming apps',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_29dc8857.jpg',
        captionAr: 'تبويب التطبيقات: البحث بالاسم أو الحزمة، فلاتر المستخدم/النظام، وتحديد أكبر 5 تطبيقات',
        captionEn: 'Apps Explorer: Search, User/System tabs, Top 5 selector, Deep Scan & storage shortcut',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_37af1b2f.jpg',
        captionAr: 'شاشة البداية: الهوية البصرية السداسية وإقلاع محرك FLASH ضمن منظومة Family Apps',
        captionEn: 'Splash Screen: Electric blue hexagonal identity and FLASH engine initialization',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_59de72a3.jpg',
        captionAr: 'الإعدادات: السمة، بصمة الأزرق الكهربائي والزمردي النابض، والأنيميشن السينمائي',
        captionEn: 'Settings & Theme: System/Light/Dark mode, Electric Blue & Emerald accents, and motion FX',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_6efc7722.jpg',
        captionAr: 'الفحص والسلوك: اللغة والتشغيل التلقائي لمسار التنظيف وتخطي تطبيقات 0 بايت',
        captionEn: 'Scan & Behavior: AR/EN toggle, Auto-Clean guidance path, and zero-byte app skipping',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_241b5089.jpg',
        captionAr: 'التحديثات وسجل التغييرات: الإصدار الرسمي v1.0 (بناء 1 · API 36) ومحرك التنظيف الموجه',
        captionEn: 'Updates & Changelog: Version 1.0 release notes targeting Android API 36 (Build 1)',
      },
      {
        url: '/assets/aistudio/Screenshot_________-_______FLASH_00479276.jpg',
        captionAr: 'عن التطبيق والحقوق: رسالة هندسة فلاش الصادقة وحقوق المطوّر ومنظومة Family Apps',
        captionEn: 'About & Rights: Developer authorship by Mohammed Elsir and Family Apps transparency statement',
      },
    ],
    downloadUrl: '/api/blob/download?app=flash',
    versionLabel: 'v1.0 · Android APK',
    isSampleEntry: false,
    featured: true,
    accentTone: 'beige',
    installLabel: { en: 'Download APK · FLASH', ar: 'تحميل تطبيق فلاش (APK)' },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#0F62FE',
      surfaceHex: '#0A192F',
      accentHex: '#38BDF8',
    },
    intendedAudience: {
      en: 'Android users seeking precise storage insight, live hardware radar, and honest cache cleanup',
      ar: 'مستخدمو أندرويد الباحثون عن فحص دقيق للتخزين ورادار العتاد وتنظيف موجه للذاكرة المؤقتة',
    },
  },
  {
    id: 'letter-challenge',
    slug: 'letter-challenge',
    name: { en: 'Letter Challenge', ar: 'تحدي الأحرف' },
    tagline: {
      en: 'Word discovery, letter puzzles, and competitive scoring',
      ar: 'تحدي لغوي يجمع اكتشاف الكلمات والربط بين الأحرف',
    },
    description: {
      en: 'Letter Challenge turns vocabulary and quick thinking into a tactile puzzle experience. Players link letter tiles to discover valid words, build combos, and climb round-by-round scoreboards in an engaging visual arena.',
      ar: 'تجربة ألغاز لغوية تقوم على سرعة البديهة واكتشاف الكلمات من مجموعة أحرف مترابطة، مع نظام نقاط وتصميم واضح.',
    },
    category: 'entertainment',
    status: 'in_development',
    platforms: ['android', 'ios', 'web'],
    features: {
      en: [
        'Interactive letter ring and grid word-formation mechanics',
        'Competitive round scoring with streak and word-length bonuses',
        'Tactile emerald and brass tile aesthetic built for crisp readability',
      ],
      ar: [
        'حلقة أحرف تفاعلية وشبكة منظمة لاكتشاف الكلمات المتقاطعة',
        'حساب نقاط تنافسي يكافئ سرعة الاستجابة وطول الكلمات',
        'تصميم بلاطات زمردي ونحاسي مريح وواضح أثناء اللعب',
      ],
    },
    implementedCapabilities: {
      en: [
        'Word discovery board concept and interactive round preview',
      ],
      ar: [
        'تصميم لوحة اكتشاف الكلمات ومعاينة تفاعلية قيد الاستكمال',
      ],
    },
    plannedCapabilities: {
      en: [
        'Official Android/iOS package release, timed rounds, and seasonal vocabulary packs',
      ],
      ar: [
        'إطلاق حزمة أندرويد الرسمية وجولات تحدي موقّتة وحزم مفردات متجددة',
      ],
    },
    previewMode: 'tiles',
    imageUrl: '',
    imageAlt: {
      en: 'Typography card for Letter Challenge',
      ar: 'بطاقة تطبيق تحدي الأحرف',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'gold',
    installLabel: undefined,
    visualPresentationType: 'concept_preview',
    brandSignature: {
      primaryHex: '#184A37',
      surfaceHex: '#F9F5EB',
      accentHex: '#D4A548',
    },
    intendedAudience: {
      en: 'Language enthusiasts, families, and players who enjoy word puzzles',
      ar: 'محبو الألغاز اللغوية والتحديات الذهنية والتنافس الممتع',
    },
  },
  {
    id: 'family-app',
    slug: 'family-app',
    name: { en: 'Family App', ar: 'تطبيق العائلة — Family App' },
    tagline: {
      en: 'A dedicated, private digital space built to keep families connected',
      ar: 'مساحة رقمية عائلية خاصة تجمع أفراد الأسرة في بيئة واحدة بسيطة وآمنة',
    },
    description: {
      en: 'Family App provides an invite-only electronic gathering space tailored for family announcements, shared moments, and everyday coordination away from noisy public social networks. Built with simplicity and belonging at its center.',
      ar: 'تجربة رقمية مخصصة للعائلة تجمع أفراد الأسرة في مساحة إلكترونية هادئة وخاصة لمشاركة الأخبار واللحظات اليومية والتنسيق الأسري بعيداً عن ضجيج المنصات العامة.',
    },
    category: 'productivity',
    status: 'in_development',
    platforms: ['android', 'ios'],
    features: {
      en: [
        'Dedicated private family circle separated from public social feeds',
        'Shared household updates, reminders, and milestone notes',
        'Calm, accessible interface designed for every generation in the family',
      ],
      ar: [
        'دائرة عائلية خاصة ومعزولة عن المنصات الاجتماعية المفتوحة',
        'مشاركة المستجدات العائلية والتنبيهات والملاحظات المشتركة',
        'واجهة واضحة وميسرة تناسب جميع الأعمار داخل الأسرة',
      ],
    },
    implementedCapabilities: {
      en: [
        'Family feed architecture and shared household space UI prototype',
      ],
      ar: [
        'تصميم واجهة المساحة العائلية وبنية المنشورات والتنسيق المشترك',
      ],
    },
    plannedCapabilities: {
      en: [
        'Private invitation codes for household member onboarding',
        'Shared family calendar events and private album organization',
      ],
      ar: [
        'أكواد دعوة خاصة لانضمام أفراد الأسرة المعتمدين',
        'تقويم عائلي مشترك وتنظيم ألبومات اللحظات الأسرية',
      ],
    },
    previewMode: 'notes',
    imageUrl: '',
    imageAlt: {
      en: 'Private family space application card',
      ar: 'بطاقة تطبيق العائلة للتواصل الخاص',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'emerald',
    installLabel: undefined,
    visualPresentationType: 'concept_preview',
    brandSignature: {
      primaryHex: '#174D38',
      surfaceHex: '#F7F3E9',
      accentHex: '#C6A96A',
    },
    intendedAudience: {
      en: 'Households and extended families wanting a calm, private coordination space',
      ar: 'الأسر والعائلات الراغبة في مساحة تواصل خاصة وهادئة بعيداً عن ضجيج المنصات العامة',
    },
  },
  {
    id: 'tabeeri',
    slug: 'tabeeri',
    name: { en: "Ta'beeri", ar: 'تعبيري' },
    tagline: {
      en: 'An evolving project focused on expression, writing, and structured learning',
      ar: 'مشروع إبداعي وتعليمي يركز على التعبير والكتابة المنظمة وتطوير الأسلوب',
    },
    description: {
      en: "Ta'beeri is a Family Apps initiative centered on written expression, vocabulary craft, and guided learning practice. Currently in active project design, its presentation reflects defined composition goals without fabricating unimplemented modules.",
      ar: 'تعبيري مشروع ضمن منظومة Family Apps يركز على تنمية مهارات التعبير والكتابة والتعلم اللغوي المنهجي. المشروع في مرحلة البناء والتطوير، ويُعرض هنا ضمن حدوده الحقيقية المخططة دون ادعاء ميزات غير منفذة.',
    },
    category: 'creative',
    status: 'in_development',
    platforms: ['android', 'web'],
    features: {
      en: [
        'Focused bilingual writing space prioritizing clarity and structure',
        'Guided expression exercises for learners and daily writers',
        'Clean typographic proportions supporting right-to-left Arabic prose',
      ],
      ar: [
        'مساحة كتابة هادئة تعطي الأولوية للوضوح وبناء الجملة',
        'تمارين تعبير موجّهة للطلبة والمهتمين بالكتابة اليومية',
        'توازن طباعي مريح يدعم النصوص العربية واللاتينية بسلاسة',
      ],
    },
    implementedCapabilities: {
      en: [
        'Interactive illustrative writing pad demonstrating expression layout',
      ],
      ar: [
        'معاينة تفاعلية توضح بيئة الكتابة وتنسيق التعبير النصي',
      ],
    },
    plannedCapabilities: {
      en: [
        'Structured writing prompts across narrative, descriptive, and study tracks',
        'Personal writing archive for tracking expression progress over time',
      ],
      ar: [
        'مسارات كتابة متدرجة في السرد والوصف والتلخيص التعليمي',
        'أرشيف شخصي لمتابعة تطور أسلوب الكتابة بمرور الوقت',
      ],
    },
    previewMode: 'grid',
    imageUrl: '',
    imageAlt: {
      en: 'Tablet and drafting sheets representing Ta’beeri writing and learning workspace',
      ar: 'جهاز لوحي ومخططات تحريرية تمثل مشروع تعبيري للكتابة والتعلم',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'beige',
    installLabel: undefined,
    visualPresentationType: 'concept_preview',
    brandSignature: {
      primaryHex: '#2C4C3E',
      surfaceHex: '#F7F2E7',
      accentHex: '#B68F4C',
    },
    intendedAudience: {
      en: 'Students and writers practicing structured bilingual composition and expression',
      ar: 'الطلبة والكتّاب الساعون لتطوير أسلوب الكتابة والتعبير المنهجي',
    },
  },
  {
    id: 'darna-ai',
    slug: 'darna-ai',
    name: { en: 'Darna AI', ar: 'دارنا AI' },
    tagline: {
      en: 'Educational artificial intelligence project within the Family Apps ecosystem',
      ar: 'مشروع ذكاء اصطناعي تعليمي ضمن منظومة Family Apps يميّز بوضوح بين المخطط والمنفّذ',
    },
    description: {
      en: 'Darna AI is an educational artificial intelligence initiative exploring guided study explanations and structured concept breakdowns. As an active ecosystem project, this presentation explicitly separates defined architecture goals from planned live AI capabilities.',
      ar: 'دارنا AI مبادرة تعليمية بالذكاء الاصطناعي ضمن منظومة Family Apps تهدف إلى تبسيط المفاهيم الدراسية بأسلوب تربوي منظم. توضح هذه الصفحة بشفافية الفرق بين الأسس المحددة حالياً والقدرات التفاعلية المخطط لتنفيذها مستقبلاً.',
    },
    category: 'education',
    status: 'planned',
    platforms: ['web', 'android', 'ios'],
    features: {
      en: [
        'Curriculum-aligned educational explanation focus rather than generic chat',
        'Clear distinction between defined project design and future AI runtime',
        'Bilingual Arabic and English conceptual study flow',
      ],
      ar: [
        'تركيز تربوي على شرح المفاهيم الدراسية بدلاً من المحادثة العشوائية',
        'فصل واضح وشفاف بين التصميم المفهومي الحالي وقدرات التشغيل المستقبلية',
        'تدفق تعليمي ثنائي اللغة يدعم العربية والإنجليزية',
      ],
    },
    implementedCapabilities: {
      en: [
        'Project identity, educational scope definition, and conceptual lesson UI layout',
      ],
      ar: [
        'تحديد الهوية التعليمية ونطاق المشروع وتصور واجهة الدروس المفهومية',
      ],
    },
    plannedCapabilities: {
      en: [
        'Interactive step-by-step subject Q&A grounded in structured educational prompts',
        'Guided quiz checks and concept summaries for students',
      ],
      ar: [
        'شروحات تفاعلية متدرجة لأسئلة المواد الدراسية وفق موجهات تعليمية منظمة',
        'ملخصات مفاهيم ومراجعات معرفية موجّهة للطلاب',
      ],
    },
    previewMode: 'orbit',
    imageUrl: '',
    imageAlt: {
      en: 'Structured educational project card for Darna',
      ar: 'بطاقة مشروع دارنا التعليمي ضمن منظومة Family Apps',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'gold',
    installLabel: undefined,
    visualPresentationType: 'concept_preview',
    brandSignature: {
      primaryHex: '#10382A',
      surfaceHex: '#FBF8F1',
      accentHex: '#C6A96A',
    },
    intendedAudience: {
      en: 'Learners seeking guided, curriculum-structured study explanations',
      ar: 'المتعلمون والطلبة الباحثون عن شروحات تعليمية منظمة وموجّهة',
    },
  },
  {
    id: 'modern-calculator',
    slug: 'modern-calculator',
    name: { en: 'Modern Calculator', ar: 'الحاسب الحديث — آلة حاسبة حديثة' },
    tagline: {
      en: '12+ scientific, graphing, matrix, programmer (HEX/DEC/BIN), financial, and internet calculation suites—100% offline and ad-free',
      ar: 'حزمة متكاملة تضم الآلة العلمية، الرسم البياني، المصفوفات، المبرمجين، الحاسبة المالية وحاسبة الإنترنت — آمنة 100% وبلا إعلانات',
    },
    description: {
      en: 'Modern Calculator brings everyday comfort together with an academic & engineering powerhouse of 12+ integrated tools: scientific & graphing suite, equation & matrix solver, step-by-step fractions, programmer converter (BIN/DEC/HEX & logic gates), internet data & download tracker, 2D/3D geometry, financial & VAT math, health/BMI, and statistics/physics—100% offline with zero ads or tracking.',
      ar: 'يجمع تطبيق «آلة حاسبة حديثة — Modern Calculator» بين سهولة الحاسبة اليومية وقوة أكثر من 12 أداة علمية وهندسية متخصصة: الآلة العلمية المتقدمة، الرسم البياني للدوال، المعادلات والمصفوفات، الكسور بالخطوات، حاسبة المبرمجين (BIN/DEC/HEX)، حاسبة الإنترنت والباقة، الهندسة (2D/3D)، الحاسبة المالية، الطب (BMI)، والإحصاء والفيزياء — ويعمل 100% دون اتصال أو إعلانات.',
    },
    category: 'utility',
    status: 'published',
    platforms: ['android'],
    features: {
      en: [
        'Scientific Calculator, Interactive Function Graphing, Equations & Matrices, and Step-by-Step Fractions',
        'Programmer Calculator (HEX/DEC/BIN & logic gates), Unit/Temperature Converters, and Internet Data & Speed Tracker',
        'Financial (Discounts, VAT, Loans), 2D/3D Geometry, Health (BMI), and Statistics/Physics—100% offline & ad-free',
      ],
      ar: [
        'الآلة العلمية المتقدمة، الرسم البياني التفاعلي للدوال، المعادلات والمصفوفات، وتبسيط الكسور بالخطوات',
        'حاسبة المبرمجين (BIN/DEC/HEX وبوابات منطقية)، تحويل الوحدات والحرارة، وحاسبة الإنترنت والباقة',
        'الحاسبة المالية (الخصومات والضريبة والأقساط)، الأشكال الهندسية 2D/3D، الطب والفيزياء والإحصاء — بلا إعلانات أو إنترنت',
      ],
    },
    implementedCapabilities: {
      en: [
        'Complete 12-tool unified suite v1.0.0 with calculation history and light/night mode toggle',
        '100% offline, zero ads, zero tracking across all modules',
      ],
      ar: [
        'حزمة موحدة تضم 12 أداة حسابية وعلمية وهندسية (الإصدار 1.0.0) مع سجل العمليات والوضع الليلي',
        'يعمل بالكامل دون اتصال بالإنترنت وبأمان تام بلا إعلانات أو تتبع',
      ],
    },
    plannedCapabilities: {
      en: [
        'Additional physics constants presets and expanded graphing export views',
      ],
      ar: [
        'إضافة ثوابت فيزيائية موسّعة وخيارات تصدير إضافية للرسوم البيانية',
      ],
    },
    previewMode: 'grid',
    imageUrl: '',
    imageAlt: {
      en: 'Official main screen interface of Modern Calculator showcasing clean keypad and quick tool switcher',
      ar: 'لقطة رسمية من الواجهة الرئيسية لتطبيق آلة حاسبة حديثة',
    },
    mediaImages: [
      {
        url: '/assets/aistudio/Screenshot_________-__________4767a39f.jpg',
        captionAr: 'الواجهة الرئيسية: لوحة الأرقام الحديثة، السجل، الوضع الليلي، وشريط الوصول السريع للأدوات',
        captionEn: 'Main Keypad: Clean buttons, history/theme toggles, and quick bottom suite bar',
      },
      {
        url: '/assets/aistudio/Screenshot_________-__________a005cce3.jpg',
        captionAr: 'دليل الأدوات (١): الآلة العلمية، الرسم البياني، المعادلات والمصفوفات، الكسور، الوحدات، والإنترنت',
        captionEn: 'All Tools Suite (1): Scientific, Graphing, Matrices, Fractions, Temperature, Units & Internet',
      },
      {
        url: '/assets/aistudio/Screenshot_________-__________8ef75c7e.jpg',
        captionAr: 'دليل الأدوات (٢): المبرمجين HEX/DEC/BIN، الأشكال الهندسية، التاريخ والعمر، المالية، الطب، والإحصاء والفيزياء',
        captionEn: 'All Tools Suite (2): Programmer, 2D/3D Geometry, Age/Date, Financial, Health BMI & Physics',
      },
      {
        url: '/assets/aistudio/Screenshot_________-__________339badd2.jpg',
        captionAr: 'عن التطبيق: رسالة المطوّر Mohammed Elsir وإصدار 1.0.0 لمنظومة Family Apps',
        captionEn: 'About Screen: Developer message by Mohammed Elsir and Version 1.0.0 badge',
      },
      {
        url: '/assets/aistudio/Screenshot_________-__________f80faa2a.jpg',
        captionAr: 'القدرات الشاملة: تطبيق آمن 100% يعمل دون اتصال وخالٍ تماماً من الإعلانات والتتبع',
        captionEn: 'Full Capabilities & Privacy Promise: 100% offline, zero ads, zero tracking',
      },
    ],
    downloadUrl: '/api/blob/download?app=modern-calculator',
    versionLabel: 'v1.0.0 · Android APK',
    isSampleEntry: false,
    featured: true,
    accentTone: 'emerald',
    installLabel: {
      en: 'Download APK · Modern Calculator',
      ar: 'تحميل آلة حاسبة حديثة (APK)',
    },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#3B46C4',
      surfaceHex: '#F7F6FC',
      accentHex: '#22D3EE',
    },
    intendedAudience: {
      en: 'Students, engineers, programmers, and everyday users wanting an offline ad-free all-in-one math suite',
      ar: 'الطلبة والمهندسون والمبرمجون والأفراد الباحثون عن حاسبة متكاملة بلا إعلانات أو إنترنت',
    },
  },
];

export const DISCIPLINE_NODES: DisciplineNode[] = [
  {
    id: 'lifestyle',
    index: '01',
    title: { en: 'Daily Rhythm & Values', ar: 'الإيقاع اليومي والقيم' },
    summary: {
      en: 'Serene companions like WIRD and Motivation Dose built to bring calm focus and encouragement to daily life.',
      ar: 'تطبيقات هادئة مثل وِرد وجرعة تحفيز تمنح الروتين اليومي سكينة وتركيزاً وإيجابية متزنة.',
    },
    principle: {
      en: 'Tranquil design without visual noise',
      ar: 'جمال هادئ خالٍ من الضجيج',
    },
    defaultPosition: { x: 18, y: 24 },
  },
  {
    id: 'utility',
    index: '02',
    title: { en: 'Focused Utilities', ar: 'الأدوات العملية' },
    summary: {
      en: 'Direct, practical utilities including My Stories and FLASH engineered around clear real-world tasks.',
      ar: 'أدوات عملية مباشرة مثل My Stories وFLASH مصممة لإنجاز مهام واضحة دون مبالغة.',
    },
    principle: {
      en: 'Transparent capability, zero hype',
      ar: 'شفافية في الوظيفة بلا مبالغات',
    },
    defaultPosition: { x: 80, y: 24 },
  },
  {
    id: 'entertainment',
    index: '03',
    title: { en: 'Language Challenges', ar: 'التحديات اللغوية' },
    summary: {
      en: 'Language and mind challenges such as Letter Challenge crafted to spark curiosity and friendly competition.',
      ar: 'تحديات لغوية وذهنية مثل تحدي الأحرف تنمّي سرعة البديهة بمتعة متزنة.',
    },
    principle: {
      en: 'Discovery through playful challenge',
      ar: 'اكتشاف لغوي وتنافس ممتع',
    },
    defaultPosition: { x: 85, y: 55 },
  },
  {
    id: 'productivity',
    index: '04',
    title: { en: 'Private Connection', ar: 'المساحات المشتركة' },
    summary: {
      en: 'Dedicated digital spaces like Family App uniting household communication in a calm private circle.',
      ar: 'مساحات رقمية مثل تطبيق العائلة تجمع التواصل الأسري في بيئة خاصة ومرتبة.',
    },
    principle: {
      en: 'Simplicity and belonging first',
      ar: 'البساطة والخصوصية أولاً',
    },
    defaultPosition: { x: 76, y: 80 },
  },
  {
    id: 'creative',
    index: '05',
    title: { en: 'Expression & Writing', ar: 'التعبير والكتابة' },
    summary: {
      en: "Projects like Ta'beeri encouraging thoughtful writing, bilingual expression, and personal clarity.",
      ar: 'مشاريع مثل تعبيري تدعم مهارات الكتابة المنظمة وصياغة الأفكار بوضوح.',
    },
    principle: {
      en: 'Structured craft for clear voice',
      ar: 'تنظيم يدعم جودة التعبير',
    },
    defaultPosition: { x: 22, y: 80 },
  },
  {
    id: 'education',
    index: '06',
    title: { en: 'Educational Initiatives', ar: 'المشاريع التعليمية' },
    summary: {
      en: 'Forward-looking initiatives like Darna AI built to separate honest milestones from planned AI tutoring.',
      ar: 'مبادرات تعليمية مثل دارنا AI تُبنى بشفافية كاملة بين ما هو جاهز وما هو قيد التخطيط.',
    },
    principle: {
      en: 'Honest engineering from day one',
      ar: 'صدق هندسي في كل مرحلة',
    },
    defaultPosition: { x: 14, y: 54 },
  },
];

/**
 * Future-ready responsible sponsorship configuration.
 * Inactive by default; enforces explicit manual review & organic separation
 * before any partner placement can ever appear.
 */
export const SPONSORSHIP_CONFIG: SponsorshipConfig = {
  enabled: false,
  reviewPolicyRequired: true,
  slots: [
    {
      id: 'ecosystem-partner-slot',
      placement: 'featured_partner',
      label: {
        en: 'Curated Partner Placement (Inactive)',
        ar: 'مساحة رعاية منتقاة (غير مفعّلة حالياً)',
      },
      active: false,
    },
  ],
};
