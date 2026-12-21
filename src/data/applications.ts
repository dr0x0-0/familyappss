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
      en: 'Calm daily remembrance and spiritual routines in emerald and ivory',
      ar: 'أذكار يومية وأوراد روحانية منظمة في تجربة هادئة بلمسات زمردية وذهبية',
    },
    description: {
      en: 'WIRD is crafted as a tranquil digital space for morning and evening remembrance (Adhkar) and daily wird tracking. Its refined emerald, warm ivory, and subtle gold geometry removes visual noise so attention stays serene and unhurried.',
      ar: 'تطبيق وِرد مساحة رقمية هادئة ومصممة بعناية للأذكار اليومية ومتابعة الأوراد الصباحية والمسائية، بلغة بصرية مستوحاة من الأخضر الزمردي والعاجي الدافئ ولمسات الذهب الهادئة بعيداً عن التشتت.',
    },
    category: 'lifestyle',
    status: 'published',
    platforms: ['android', 'ios'],
    features: {
      en: [
        'Structured morning, evening, and daily remembrance sequences',
        'Calm tactile tasbih counter with gentle haptic-style pacing',
        'Clean Arabic typography framed with restrained geometric borders',
      ],
      ar: [
        'ترتيب مريح لأذكار الصباح والمساء والأوراد اليومية',
        'عداد تسبيح هادئ وسلس للاستخدام اليومي دون تشتيت',
        'خط عربي واضح مؤطّر بزخارف هندسية رصينة غير متكلفة',
      ],
    },
    implementedCapabilities: {
      en: [
        'Curated daily Adhkar reading layout in emerald and warm ivory',
        'Focused counter workflow for daily remembrance tracking',
      ],
      ar: [
        'واجهة قراءة مريحة للأذكار بالأخضر الزمردي والعاجي الدافئ',
        'آلية عدّ بسيطة ومباشرة لمتابعة الأوراد اليومية',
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
    imageUrl: '/src/assets/images/product_wird_showcase_1797236493651.jpg',
    imageAlt: {
      en: 'Smartphone on warm travertine stone displaying calm emerald and gold geometric border for WIRD',
      ar: 'هاتف ذكي على حجر دافئ يعرض واجهة وِرد الهادئة بالزمردي والذهبي',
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
      en: 'Concise motivational messages and thoughtful daily encouragement',
      ar: 'رسائل تحفيزية موجزة وكلمات تشجيع يومية بأسلوب قريب وإيجابي',
    },
    description: {
      en: 'Motivation Dose delivers short, grounded reflections and encouraging notes built to brighten ordinary moments. Designed to feel approachable and clear, without exaggerated promises or unsupported psychological claims.',
      ar: 'يقدّم تطبيق جرعة تحفيز عبارات تشجيعية قصيرة وتأملات إيجابية واضحة ترافق يومك ببساطة ولطف، دون أي وعود مبالغ فيها أو ادعاءات علاجية غير موثقة.',
    },
    category: 'lifestyle',
    status: 'published',
    platforms: ['android', 'ios'],
    features: {
      en: [
        'Short, readable motivational cards tailored for quick daily pauses',
        'Simple swipe-and-save flow for favorite encouraging passages',
        'Warm ivory aesthetic with balanced Arabic and English presentation',
      ],
      ar: [
        'بطاقات تحفيزية موجزة وسهلة القراءة للاستراحة اليومية السريعة',
        'حفظ سريع للعبارات الملهمة للرجوع إليها في أي وقت',
        'هوية دافئة تجمع العاجي والذهبي بوضوح وبساطة',
      ],
    },
    implementedCapabilities: {
      en: [
        'Daily inspirational card stream and favorite note bookmarking',
        'Clean high-contrast typography for comfortable reading',
      ],
      ar: [
        'عرض متجدد للبطاقات التحفيزية وإمكانية حفظ المفضلات',
        'تصميم مريح للعين يبرز العبارة دون إضافات مزعجة',
      ],
    },
    plannedCapabilities: {
      en: [
        'Topic filtering across focus, patience, and creative persistence',
        'Shareable card export formatted for messaging apps',
      ],
      ar: [
        'تصنيف الجرعات حسب الموضوع مثل العمل والمثابرة والتفاؤل',
        'تصدير البطاقات كصور أنيقة للمشاركة السريعة',
      ],
    },
    previewMode: 'solar',
    imageUrl: '/src/assets/images/product_motivation_dose_1797236493357.jpg',
    imageAlt: {
      en: 'Smartphone beside linen cards and brass paperweight displaying calm editorial quotes for Motivation Dose',
      ar: 'هاتف بجوار بطاقات ورقية عاجية يعرض واجهة تطبيق جرعة تحفيز',
    },
    downloadUrl:
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/%D8%AC%D8%B1%D8%B9%D8%A9%20%D8%AA%D8%AD%D9%81%D9%8A%D8%B2%20.apk',
    isSampleEntry: false,
    featured: false,
    accentTone: 'gold',
    installLabel: { en: 'Download APK · Motivation Dose', ar: 'تحميل جرعة تحفيز (APK)' },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#9A7228',
      surfaceHex: '#FBF7EE',
      accentHex: '#174D38',
    },
    intendedAudience: {
      en: 'Readers looking for concise daily encouragement and saved reflections',
      ar: 'القراء الراغبون في كلمات تشجيعية موجزة وحفظ العبارات الإيجابية',
    },
  },
  {
    id: 'my-stories',
    slug: 'my-stories',
    name: { en: 'My Stories', ar: 'قصصي — My Stories' },
    tagline: {
      en: 'Practical status saver for WhatsApp and WhatsApp Business media',
      ar: 'أداة عملية لحفظ حالات واتساب وواتساب للأعمال محلياً على جهازك',
    },
    description: {
      en: 'My Stories helps users organize, preview, and locally save photo and video statuses viewed in WhatsApp and WhatsApp Business. Its direct three-step workflow keeps media handling straightforward without overclaiming unsupported background automation.',
      ar: 'تطبيق عملي يساعد المستخدمين على تصفح ومعاينة وحفظ حالات الصور والفيديو من واتساب وواتساب للأعمال مباشرة على الهاتف بخطوات واضحة وبسيطة دون أي ميزات وهمية.',
    },
    category: 'utility',
    status: 'published',
    platforms: ['android'],
    features: {
      en: [
        'Supports both standard WhatsApp and WhatsApp Business status folders',
        'Clean grid preview separating photo and video statuses clearly',
        'Direct local save and instant gallery organization on device',
      ],
      ar: [
        'دعم مزدوج لحالات واتساب العادي وواتساب للأعمال في مكان واحد',
        'عرض منظم يفصل حالات الصور عن الفيديو بوضوح تام',
        'حفظ فوري على ذاكرة الجهاز وتنظيم سهل للوصول السريع',
      ],
    },
    implementedCapabilities: {
      en: [
        'Three-step workflow: view status in WhatsApp -> preview in My Stories -> save locally',
        'Dedicated tabs for image statuses, video clips, and saved items',
      ],
      ar: [
        'مسار عمل من ثلاث خطوات: مشاهدة الحالة -> المعاينة داخل التطبيق -> الحفظ المحلي',
        'تبويبات منفصلة للصور ومقاطع الفيديو والحالات المحفوظة',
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
    imageUrl: '/src/assets/images/product_my_stories_1797236494079.jpg',
    imageAlt: {
      en: 'Smartphone on warm sandstone showcasing clean emerald and ivory status gallery tiles for My Stories',
      ar: 'هاتف على حجر رملي يعرض معرض تنظيم الحالات لتطبيق My Stories',
    },
    downloadUrl: 'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/My%20Stories%20.apk',
    isSampleEntry: false,
    featured: false,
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
    id: 'letter-challenge',
    slug: 'letter-challenge',
    name: { en: 'Letter Challenge', ar: 'تحدي الأحرف' },
    tagline: {
      en: 'Word discovery, letter puzzles, and competitive scoring',
      ar: 'تحدي لغوي يجمع اكتشاف الكلمات والربط بين الأحرف والتنافس الذكي',
    },
    description: {
      en: 'Letter Challenge turns vocabulary and quick thinking into a tactile puzzle experience. Players link letter tiles to discover valid words, build combos, and climb round-by-round scoreboards in an engaging visual arena.',
      ar: 'تجربة ألعاب لغوية تقوم على سرعة البديهة واكتشاف الكلمات من مجموعة أحرف مترابطة، مع نظام نقاط تنافسي وتصميم تفاعلي يجمع بين المتعة الذهنية والجمال البصري.',
    },
    category: 'entertainment',
    status: 'published',
    platforms: ['android', 'ios', 'web'],
    features: {
      en: [
        'Interactive letter ring and grid word-formation mechanics',
        'Competitive round scoring with streak and word-length bonuses',
        'Tactile emerald and brass tile aesthetic built for crisp readability',
      ],
      ar: [
        'حلقة أحرف تفاعلية وشبكة ذكية لاكتشاف الكلمات المتقاطعة',
        'حساب نقاط تنافسي يكافئ سرعة الاستجابة وطول الكلمات',
        'تصميم بلاطات زمردي ونحاسي مريح وواضح أثناء اللعب',
      ],
    },
    implementedCapabilities: {
      en: [
        'Word discovery board with live score calculation and round feedback',
        'Interactive preview playable directly on this product page',
      ],
      ar: [
        'لوحة اكتشاف كلمات مع احتساب فوري للنقاط وتقدم الجولات',
        'معاينة تفاعلية قابلة للتجربة مباشرة داخل صفحة التطبيق',
      ],
    },
    plannedCapabilities: {
      en: [
        'Timed tournament rounds and seasonal vocabulary packs',
      ],
      ar: [
        'جولات تحدي موقّتة وحزم مفردات متجددة',
      ],
    },
    previewMode: 'tiles',
    imageUrl: '/src/assets/images/product_letter_challenge_1797236493971.jpg',
    imageAlt: {
      en: 'Emerald and brass letter tiles beside smartphone puzzle wheel for Letter Challenge',
      ar: 'بلاطات أحرف زمردية ونحاسية بجوار هاتف يعرض عجلة تحدي الأحرف',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'gold',
    installLabel: { en: 'Install Letter Challenge', ar: 'تثبيت تحدي الأحرف' },
    visualPresentationType: 'illustrative_mockup',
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
    id: 'flash',
    slug: 'flash',
    name: { en: 'FLASH', ar: 'فلاش — FLASH' },
    tagline: {
      en: 'Transparent device storage overview and clutter cleanup utility concept',
      ar: 'مفهوم أداة واضحة لفهم مساحة تخزين الهاتف وتنظيف الملفات غير الضرورية',
    },
    description: {
      en: 'FLASH is a phone storage and cleaning utility concept designed to help people clearly inspect where storage goes—such as large media, residual folders, and temporary app caches—without misleading claims about speeding up processors or removing viruses.',
      ar: 'فلاش مفهوم أداة عملية لإدارة مساحة الهاتف تساعد المستخدم على فهم استهلاك التخزين (مثل الملفات الكبيرة والمخلفات المؤقتة) وتنظيم المساحة بشفافية تامة، دون أي ادعاءات مضللة حول تسريع المعالج أو مكافحة الفيروسات.',
    },
    category: 'utility',
    status: 'in_development',
    platforms: ['android'],
    features: {
      en: [
        'Visual breakdown of device storage categories by actual size',
        'User-reviewed temporary file and residual cache cleanup suggestions',
        'Straightforward reporting with zero exaggerated performance claims',
      ],
      ar: [
        'توضيح بصري لأقسام مساحة التخزين وحجم كل فئة بدقة',
        'اقتراحات تنظيف الملفات المؤقتة والمخلفات بموافقة المستخدم المباشرة',
        'عرض واقعي وشفاف لقدرات التخزين دون وعود وهمية',
      ],
    },
    implementedCapabilities: {
      en: [
        'Defined storage visualization model and category breakdown interface',
      ],
      ar: [
        'تصميم نموذج عرض المساحة وتصنيف الملفات الكبيرة والمؤقتة',
      ],
    },
    plannedCapabilities: {
      en: [
        'On-device storage index scanner with safe manual confirmation before deletion',
        'Large duplicate photo and video review workflow',
      ],
      ar: [
        'فاحص محلي للمساحة يتطلب تأكيداً يدوياً قبل حذف أي ملف',
        'مسار مراجعة للصور ومقاطع الفيديو الكبيرة والمكررة',
      ],
    },
    previewMode: 'orbit',
    imageUrl: '/src/assets/images/product_flash_storage_1797237299332.jpg',
    imageAlt: {
      en: 'Clean Android phone display on slate beside anodized aluminum drives showing transparent storage breakdown for FLASH',
      ar: 'واجهة هاتف نظيفة تعرض توزيع مساحة التخزين بشفافية لتطبيق FLASH',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'beige',
    installLabel: { en: 'Install FLASH (Coming Soon)', ar: 'تثبيت FLASH (قريباً)' },
    visualPresentationType: 'concept_preview',
    brandSignature: {
      primaryHex: '#1F3A31',
      surfaceHex: '#F4EFE4',
      accentHex: '#C6A96A',
    },
    intendedAudience: {
      en: 'Phone users seeking straightforward visibility into storage space usage',
      ar: 'مستخدمو الهواتف الباحثون عن رؤية واضحة ومنظمة لاستهلاك مساحة التخزين',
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
    imageUrl: '/src/assets/images/product_family_app_space_1797237298898.jpg',
    imageAlt: {
      en: 'Smartphone on warm linen and oak table displaying private Family App household circle interface',
      ar: 'هاتف على خشب البلوط والكتان الدافئ يعرض واجهة الدائرة العائلية لتطبيق العائلة',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'emerald',
    installLabel: { en: 'Install Family App (Coming Soon)', ar: 'تثبيت تطبيق العائلة (قريباً)' },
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
    imageUrl: '/src/assets/images/product_ecosystem_devices_1797236496358.jpg',
    imageAlt: {
      en: 'Tablet and drafting sheets representing Ta’beeri structured writing and learning workspace',
      ar: 'لوح ذكي ومخططات تحريرية تمثل مشروع تعبيري للكتابة والتعلم',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'beige',
    installLabel: { en: "Install Ta'beeri (In Development)", ar: 'تثبيت تعبيري (قيد التطوير)' },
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
    imageUrl: '/src/assets/images/product_darna_ai_study_1797237297599.jpg',
    imageAlt: {
      en: 'Emerald desk surface with tablet displaying structured study concept interface for Darna AI',
      ar: 'لوح ذكي على مكتب زمردي يعرض واجهة مفهومية منظمة للتعلم في مشروع دارنا AI',
    },
    downloadUrl: null,
    isSampleEntry: false,
    featured: false,
    accentTone: 'gold',
    installLabel: { en: 'Install Darna AI (Planned)', ar: 'تثبيت دارنا AI (مخطط له)' },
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
      en: 'Digital calculations in a modern style with speed, precision, and visual clarity',
      ar: 'الحسابات الرقمية بأسلوب عصري يجمع الدقة الحسابية والبساطة المنظمة للاستخدام اليومي',
    },
    description: {
      en: 'Modern Calculator stands among the completed applications in the Family Apps ecosystem. Built as an organized everyday calculation tool, it brings clear numeric readability, smooth operation sequencing, and practical reliability together in a focused Android experience.',
      ar: 'يأتي تطبيق الحاسب الحديث (آلة حاسبة حديثة) ضمن المنتجات المكتملة في منظومة Family Apps، ليقدّم أداة حسابية عملية تجمع بين وضوح الأرقام، سرعة العمليات اليومية، وتنظيم الواجهة بأسلوب عصري بعيد عن التعقيد.',
    },
    category: 'utility',
    status: 'published',
    platforms: ['android'],
    features: {
      en: [
        'Crisp arithmetic engine covering addition, subtraction, multiplication, division, and percentages',
        'Clean, glare-free expression and result display built for comfortable daily reading',
        'Completed official Android release package (APK) ready for direct installation',
      ],
      ar: [
        'إجراء العمليات الحسابية اليومية من جمع وطرح وضرب وقسمة ونسب مئوية بسلاسة ودقة',
        'شاشة عرض واضحة ومنظمة للأرقام والنتائج تمنع الأخطاء وتسهّل المتابعة السريعة',
        'تطبيق مكتمل ومتاح للتحميل المباشر بنسخة أندرويد رسمية (APK)',
      ],
    },
    implementedCapabilities: {
      en: [
        'Completed Android application ready for immediate download and everyday calculation',
        'Interactive live calculator preview directly inside the product page',
      ],
      ar: [
        'تطبيق أندرويد مكتمل وجاهز للتنزيل المباشر والاستخدام العملي اليومي',
        'معاينة تفاعلية حية للآلة الحاسبة متوفرة مباشرة داخل صفحة التطبيق',
      ],
    },
    plannedCapabilities: {
      en: [
        'Optional calculation tape history and quick unit conversion tools in upcoming releases',
      ],
      ar: [
        'إضافة سجل تاريخي للعمليات الحسابية ومحول وحدات سريع في التحديثات القادمة',
      ],
    },
    previewMode: 'grid',
    imageUrl: '',
    imageAlt: {
      en: 'Modern Calculator typographic card featuring emerald and warm ivory numeric proportions',
      ar: 'بطاقة الحاسب الحديث — آلة حاسبة حديثة بأسلوب بصري منظم وواضح',
    },
    downloadUrl:
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/uploads/آلة%20حاسبة%20حديثة1.apk',
    isSampleEntry: false,
    featured: false,
    accentTone: 'emerald',
    installLabel: {
      en: 'Download APK · Modern Calculator',
      ar: 'تحميل آلة حاسبة حديثة (APK)',
    },
    visualPresentationType: 'illustrative_mockup',
    brandSignature: {
      primaryHex: '#134E4A',
      surfaceHex: '#F3F7F5',
      accentHex: '#C6A96A',
    },
    intendedAudience: {
      en: 'Students, households, and professionals seeking a fast, clean everyday Android calculator',
      ar: 'الطلبة والأفراد والمهنيون الباحثون عن آلة حاسبة حديثة وسريعة لأجهزة أندرويد',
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
    title: { en: 'Intelligent Play', ar: 'الترفيه الذكي' },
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
    title: { en: 'Guided AI Learning', ar: 'التعلم الذكي' },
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
