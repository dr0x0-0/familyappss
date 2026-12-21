import type { AppCategory, ApplicationItem, LocalizedText } from '../types/ecosystem';
import type {
  GuidedTourStep,
  ProductRelationship,
  ProductTheaterProfile,
  StorytellingFlavor,
  TheaterSceneSpec,
  TimelineMilestone,
  UniverseDiscoveryMode,
  UniverseNodeLayout,
} from '../types/universe';

export const UNIVERSE_BACKDROP_IMAGE =
  '/src/assets/images/family_universe_backdrop_1797237299098.jpg';

const CANONICAL_NODE_POSITIONS: Record<
  string,
  { x: number; y: number; angleDeg: number; orbitRing: 1 | 2; shortLabel: LocalizedText; flavor: StorytellingFlavor }
> = {
  wird: {
    x: 26,
    y: 25,
    angleDeg: -135,
    orbitRing: 1,
    shortLabel: { en: 'Daily Remembrance', ar: 'الأذكار اليومية' },
    flavor: 'serene',
  },
  'motivation-dose': {
    x: 50,
    y: 16,
    angleDeg: -90,
    orbitRing: 1,
    shortLabel: { en: 'Daily Encouragement', ar: 'التشجيع اليومي' },
    flavor: 'encouraging',
  },
  'my-stories': {
    x: 75,
    y: 25,
    angleDeg: -45,
    orbitRing: 1,
    shortLabel: { en: 'Status Organizer', ar: 'حفظ الحالات' },
    flavor: 'practical',
  },
  'letter-challenge': {
    x: 82,
    y: 52,
    angleDeg: 0,
    orbitRing: 1,
    shortLabel: { en: 'Word Discovery', ar: 'تحدي الكلمات' },
    flavor: 'playful',
  },
  flash: {
    x: 74,
    y: 78,
    angleDeg: 45,
    orbitRing: 2,
    shortLabel: { en: 'Storage Utility', ar: 'تحليل التخزين' },
    flavor: 'technical',
  },
  'family-app': {
    x: 50,
    y: 84,
    angleDeg: 90,
    orbitRing: 2,
    shortLabel: { en: 'Private Family Circle', ar: 'الدائرة العائلية' },
    flavor: 'private',
  },
  tabeeri: {
    x: 26,
    y: 77,
    angleDeg: 135,
    orbitRing: 2,
    shortLabel: { en: 'Structured Writing', ar: 'التعبير والكتابة' },
    flavor: 'editorial',
  },
  'darna-ai': {
    x: 17,
    y: 51,
    angleDeg: 180,
    orbitRing: 2,
    shortLabel: { en: 'Guided Learning AI', ar: 'التعليم الذكي' },
    flavor: 'educational',
  },
  'modern-calculator': {
    x: 86,
    y: 36,
    angleDeg: -22,
    orbitRing: 2,
    shortLabel: { en: 'Modern Calculator', ar: 'الحاسب الحديث' },
    flavor: 'technical',
  },
};

function inferFlavorForApp(app: ApplicationItem): StorytellingFlavor {
  const canonical = CANONICAL_NODE_POSITIONS[app.slug] ?? CANONICAL_NODE_POSITIONS[app.id];
  if (canonical) return canonical.flavor;
  switch (app.category) {
    case 'lifestyle':
      return 'serene';
    case 'utility':
      return 'technical';
    case 'entertainment':
      return 'playful';
    case 'productivity':
      return 'private';
    case 'creative':
      return 'editorial';
    case 'education':
      return 'educational';
    default:
      return 'serene';
  }
}

/**
 * Generates spatial Family Universe coordinates dynamically from the active application list.
 * Supports both the canonical 8 apps and any additional products added via OwnerDashboard.
 */
export function buildUniverseNodes(apps: ApplicationItem[]): UniverseNodeLayout[] {
  const customApps = apps.filter(
    (app) => !CANONICAL_NODE_POSITIONS[app.slug] && !CANONICAL_NODE_POSITIONS[app.id]
  );

  let customCounter = 0;
  return apps.map((app) => {
    const preset = CANONICAL_NODE_POSITIONS[app.slug] ?? CANONICAL_NODE_POSITIONS[app.id];
    if (preset) {
      return {
        appId: app.id,
        app,
        x: preset.x,
        y: preset.y,
        angleDeg: preset.angleDeg,
        orbitRing: preset.orbitRing,
        shortLabel: preset.shortLabel,
        flavor: preset.flavor,
      };
    }

    // Place any administrator-added product on a balanced outer orbital ring cleanly without overlap
    const totalCustom = Math.max(1, customApps.length);
    const angleDeg = -72 + (customCounter * 360) / totalCustom;
    customCounter += 1;
    const rad = (angleDeg * Math.PI) / 180;
    const rx = 38;
    const ry = 36;
    const x = Math.min(89, Math.max(11, Math.round(50 + Math.cos(rad) * rx)));
    const y = Math.min(89, Math.max(11, Math.round(50 + Math.sin(rad) * ry)));

    return {
      appId: app.id,
      app,
      x,
      y,
      angleDeg,
      orbitRing: 2,
      shortLabel: {
        en: app.tagline.en.split(/[.,—]/)[0]?.slice(0, 26) || app.name.en,
        ar: app.tagline.ar.split(/[.,—]/)[0]?.slice(0, 26) || app.name.ar,
      },
      flavor: inferFlavorForApp(app),
    };
  });
}

const CURATED_RELATIONSHIPS: ProductRelationship[] = [
  {
    id: 'rel-wird-motivation',
    fromId: 'wird',
    toId: 'motivation-dose',
    kind: 'shared_category',
    reason: {
      en: 'Both belong to Daily Rhythm — supporting calm morning and evening reflection habits.',
      ar: 'كلاهما ينتمي لمسار الإيقاع اليومي لدعم التأمل الهادئ والكلمة الطيبة.',
    },
  },
  {
    id: 'rel-mystories-flash',
    fromId: 'my-stories',
    toId: 'flash',
    kind: 'complementary_purpose',
    reason: {
      en: 'Practical phone media stewardship — organizing saved status files alongside storage visibility.',
      ar: 'تكامل عملي لإدارة وسائط الهاتف بين تنظيم الحالات المحفوظة ومراقبة مساحة التخزين.',
    },
  },
  {
    id: 'rel-letter-tabeeri',
    fromId: 'letter-challenge',
    toId: 'tabeeri',
    kind: 'complementary_purpose',
    reason: {
      en: 'Language craft connection — playful vocabulary discovery paired with structured written expression.',
      ar: 'ترابط لغوي يجمع بين اكتشاف المفردات باللعب وتطوير التعبير والكتابة المنهجية.',
    },
  },
  {
    id: 'rel-tabeeri-darna',
    fromId: 'tabeeri',
    toId: 'darna-ai',
    kind: 'shared_audience',
    reason: {
      en: 'Designed for learners — pairing guided composition practice with structured educational support.',
      ar: 'موجهان للمتعلمين والطلبة عبر الجمع بين ممارسة التعبير والشرح التعليمي المنظم.',
    },
  },
  {
    id: 'rel-family-wird',
    fromId: 'family-app',
    toId: 'wird',
    kind: 'shared_ecosystem',
    reason: {
      en: 'Calm household identity — sharing uncluttered emerald-and-ivory clarity across everyday life.',
      ar: 'هوية هادئة ومشتركة تجمع بين السكينة اليومية والخصوصية العائلية دون ضجيج.',
    },
  },
  {
    id: 'rel-calculator-flash',
    fromId: 'modern-calculator',
    toId: 'flash',
    kind: 'shared_category',
    reason: {
      en: 'Focused Android utilities — delivering fast, organized everyday tools without visual clutter.',
      ar: 'تكامل الأدوات العملية لأندرويد — أداء سريع وواجهة منظمة خالية من التعقيد.',
    },
  },
];

/**
 * Derives authentic semantic relationships present among the active applications.
 * Never fabricates nonexistent cross-app API syncing.
 */
export function deriveAppRelationships(apps: ApplicationItem[]): ProductRelationship[] {
  const byKey = new Map<string, ApplicationItem>();
  for (const app of apps) {
    byKey.set(app.id, app);
    byKey.set(app.slug, app);
  }

  const resolved: ProductRelationship[] = [];
  const seenPairs = new Set<string>();

  for (const rel of CURATED_RELATIONSHIPS) {
    const a = byKey.get(rel.fromId);
    const b = byKey.get(rel.toId);
    if (a && b && a.id !== b.id) {
      const pairKey = [a.id, b.id].sort().join('::');
      seenPairs.add(pairKey);
      resolved.push({
        ...rel,
        fromId: a.id,
        toId: b.id,
      });
    }
  }

  // Link any custom administrator-added applications into the same category or Family Apps shared core
  for (let i = 0; i < apps.length; i += 1) {
    for (let j = i + 1; j < apps.length; j += 1) {
      const a = apps[i];
      const b = apps[j];
      if (a.category !== b.category) continue;
      const pairKey = [a.id, b.id].sort().join('::');
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      resolved.push({
        id: `rel-cat-${a.id}-${b.id}`,
        fromId: a.id,
        toId: b.id,
        kind: 'shared_category',
        reason: {
          en: 'Connected through shared ecosystem category and unified Family Apps visual standards.',
          ar: 'ترابط عبر نفس المسار الرقمي والمعايير البصرية الموحدة في Family Apps.',
        },
      });
    }
  }

  return resolved;
}

export function getFlavorMotionMood(flavor: StorytellingFlavor): {
  motionMood: LocalizedText;
  pacingLabel: LocalizedText;
  ambientChordHz: [number, number, number];
} {
  switch (flavor) {
    case 'serene':
      return {
        motionMood: { en: 'Serene Sanctuary Focus', ar: 'سكينة وتركيز روحاني' },
        pacingLabel: { en: 'Unhurried cadence', ar: 'إيقاع هادئ ومتزن' },
        ambientChordHz: [220, 277.18, 329.63],
      };
    case 'encouraging':
      return {
        motionMood: { en: 'Warm Uplift & Clarity', ar: 'دفء وتشجيع إيجابي' },
        pacingLabel: { en: 'Gentle uplifting fade', ar: 'انتقال دافئ ومريح' },
        ambientChordHz: [246.94, 311.13, 369.99],
      };
    case 'practical':
      return {
        motionMood: { en: 'Step-by-Step Utility', ar: 'وضوح عملي مباشر' },
        pacingLabel: { en: 'Structured three-step flow', ar: 'تسلسل خطوات واضح' },
        ambientChordHz: [196, 246.94, 293.66],
      };
    case 'playful':
      return {
        motionMood: { en: 'Kinetic Word Discovery', ar: 'تفاعل وحيوية ذهنية' },
        pacingLabel: { en: 'Crisp tactile spring', ar: 'نبض حركي تفاعلي' },
        ambientChordHz: [261.63, 329.63, 392.0],
      };
    case 'technical':
      return {
        motionMood: { en: 'Calibrated Transparency', ar: 'دقة تقنية وشفافية' },
        pacingLabel: { en: 'Linear measured reveal', ar: 'عرض تحليلي منضبط' },
        ambientChordHz: [174.61, 220.0, 261.63],
      };
    case 'private':
      return {
        motionMood: { en: 'Warm Household Circle', ar: 'خصوصية عائلية دافئة' },
        pacingLabel: { en: 'Soft welcoming depth', ar: 'عمق هادئ ومطمئن' },
        ambientChordHz: [220, 261.63, 329.63],
      };
    case 'editorial':
      return {
        motionMood: { en: 'Structured Prose Craft', ar: 'بناء تحريري وتعبيري' },
        pacingLabel: { en: 'Composed literary pacing', ar: 'إيقاع كتابي متماسك' },
        ambientChordHz: [196, 261.63, 329.63],
      };
    case 'educational':
      return {
        motionMood: { en: 'Transparent Study Scope', ar: 'رؤية تعليمية واضحة' },
        pacingLabel: { en: 'Conceptual blueprint transition', ar: 'تحول مفاهيمي منظم' },
        ambientChordHz: [220, 293.66, 349.23],
      };
  }
}

/**
 * Generates the authentic 7-scene Product Launch Theater sequence dynamically for any app.
 */
export function getTheaterProfile(app: ApplicationItem): ProductTheaterProfile {
  const flavor = inferFlavorForApp(app);
  const mood = getFlavorMotionMood(flavor);

  const stageLabelEn =
    app.status === 'published'
      ? app.downloadUrl
        ? 'Official Release Package Available'
        : 'Product Showcase (Package Unassigned)'
      : app.status === 'in_development'
      ? 'In Active Development'
      : 'Planned Ecosystem Concept';

  const stageLabelAr =
    app.status === 'published'
      ? app.downloadUrl
        ? 'الإصدار الرسمي متاح للتحميل المباشر'
        : 'منتج جاهز للعرض (بانتظار ربط الحزمة)'
      : app.status === 'in_development'
      ? 'قيد التطوير النشط'
      : 'مبادرة مخطط لها';

  const scenes: TheaterSceneSpec[] = [
    {
      index: 1,
      key: 'identity',
      kicker: { en: 'Scene 01 · Identity', ar: 'المشهد ٠١ · الهوية' },
      headline: app.name,
      body: app.tagline,
    },
    {
      index: 2,
      key: 'purpose',
      kicker: { en: 'Scene 02 · Purpose & Audience', ar: 'المشهد ٠٢ · الغاية والجمهور' },
      headline: {
        en: `Designed around ${app.intendedAudience?.en ?? 'clear human utility'}`,
        ar: `صُمم لخدمة ${app.intendedAudience?.ar ?? 'غرض إنساني واضح ومباشر'}`,
      },
      body: app.description,
    },
    {
      index: 3,
      key: 'experience',
      kicker: { en: 'Scene 03 · Visual Experience', ar: 'المشهد ٠٣ · التجربة البصرية' },
      headline: {
        en:
          app.visualPresentationType === 'concept_preview'
            ? `${app.name.en} — Conceptual Interface Direction`
            : `${app.name.en} — Visual Product Frame`,
        ar:
          app.visualPresentationType === 'concept_preview'
            ? `${app.name.ar} — التوجه البصري المفهومي`
            : `${app.name.ar} — الهوية المرئية للمنتج`,
      },
      body: {
        en:
          app.visualPresentationType === 'concept_preview'
            ? 'Concept visualization illustrating the calm visual direction and layout principles of the project.'
            : 'Editorial visual composition presenting the distinct atmosphere and interface proportions of the app.',
        ar:
          app.visualPresentationType === 'concept_preview'
            ? 'عرض بصري مفهومي يوضح الاتجاه التصميمي الهادئ وتناسق الواجهات المخططة للمشروع.'
            : 'لقطة تقديمية مخصصة تبرز الطابع البصري المستقل وتفاصيل الواجهة الخاصة بالتطبيق.',
      },
    },
    {
      index: 4,
      key: 'features',
      kicker: { en: 'Scene 04 · Verified Capabilities', ar: 'المشهد ٠٤ · القدرات الحقيقية' },
      headline: {
        en: 'Focused Capabilities Without Exaggeration',
        ar: 'مزايا محددة بشفافية دون مبالغة',
      },
      body: {
        en: app.features.en.join(' · '),
        ar: app.features.ar.join(' · '),
      },
    },
    {
      index: 5,
      key: 'demo',
      kicker: { en: 'Scene 05 · Interactive Walkthrough', ar: 'المشهد ٠٥ · التجربة التفاعلية' },
      headline: {
        en: `Try the ${app.name.en} Interface Flow`,
        ar: `اختبر تدفق واجهة ${app.name.ar} مباشرة`,
      },
      body: {
        en: 'Hands-on browser walkthrough reflecting the real intended flow without claiming live external servers.',
        ar: 'معاينة تفاعلية داخل المتصفح تحاكي أسلوب الاستخدام الفعلي دون ادعاء اتصالات خادم غير موجودة.',
      },
    },
    {
      index: 6,
      key: 'availability',
      kicker: { en: 'Scene 06 · Availability Status', ar: 'المشهد ٠٦ · حالة الإتاحة الحقيقية' },
      headline: { en: stageLabelEn, ar: stageLabelAr },
      body: {
        en: app.downloadUrl
          ? 'Official release package link is available and verified for Family Apps users.'
          : 'Official download links will appear here directly once this release is finalized.',
        ar: app.downloadUrl
          ? 'رابط الإصدار الرسمي متاح وموثق لمستخدمي Family Apps.'
          : 'سيتوفر رابط التحميل الرسمي فور اعتماد النسخة النهائية وإتاحتها.',
      },
    },
    {
      index: 7,
      key: 'action',
      kicker: { en: 'Scene 07 · Continue Exploring', ar: 'المشهد ٠٧ · الخطوة التالية' },
      headline: {
        en: `Explore ${app.name.en} Further`,
        ar: `تابع استكشاف ${app.name.ar} في المنظومة`,
      },
      body: {
        en: 'Inspect detailed capabilities, compare alongside other Family Apps products, or return to Family Universe.',
        ar: 'استعرض التفاصيل الكاملة، أو قارنه مع بقية تطبيقات المنظومة، أو عُد إلى خريطة عالم Family Universe.',
      },
    },
  ];

  return {
    flavor,
    motionMood: mood.motionMood,
    pacingLabel: mood.pacingLabel,
    ambientChordHz: mood.ambientChordHz,
    scenes,
  };
}

/**
 * Ecosystem & per-product timeline milestones. Strictly truthful — no fabricated historical releases.
 */
export const ECOSYSTEM_TIMELINE_MILESTONES: TimelineMilestone[] = [
  {
    id: 'ms-founding',
    dateLabel: { en: 'January 2026', ar: 'يناير ٢٠٢٦' },
    title: {
      en: 'Establishment of Family Apps Ecosystem',
      ar: 'تأسيس منظومة Family Apps',
    },
    summary: {
      en: 'Founded by Mohammed Elsir with a unified vision to craft independent digital applications sharing calm clarity and intentional design.',
      ar: 'تأسست المنظومة على يد المؤسس محمد السر برؤية موحدة لبناء تطبيقات رقمية مستقلة يجمعها الوضوح وجودة التصميم.',
    },
    stage: 'founded',
    verifiedFact: true,
  },
  {
    id: 'ms-core-suite',
    dateLabel: { en: '2026 · Active Catalog', ar: '٢٠٢٦ · الكتالوج النشط' },
    title: {
      en: 'Nine-Product Ecosystem Defined & Unified',
      ar: 'تحديد وتوحيد تسعة تطبيقات ومشاريع رقمية',
    },
    summary: {
      en: 'Unified WIRD, Motivation Dose, My Stories, Letter Challenge, FLASH, Family App, Ta’beeri, Darna AI, and Modern Calculator within Family Universe and the Launch Theater.',
      ar: 'توحيد وِرد وجرعة تحفيز وMy Stories وتحدي الأحرف وفلاش وتطبيق العائلة وتعبيري ودارنا AI والحاسب الحديث ضمن عالم تفاعلي ومسرح إطلاق واحد.',
    },
    stage: 'active',
    verifiedFact: true,
  },
  {
    id: 'ms-releases-pending',
    dateLabel: { en: 'Upcoming Verification', ar: 'مراحل الإصدار القادمة' },
    title: {
      en: 'Official Package Linking & Store Releases',
      ar: 'ربط الحزم الرسمية وإطلاق النسخ المعتمدة',
    },
    summary: {
      en: 'Official install packages and release notes appear cleanly per product once each build is published.',
      ar: 'تُتاح روابط التحميل الرسمية وسجلات الإصدار الموثقة لكل تطبيق فور نشره واعتماده.',
    },
    stage: 'planned',
    verifiedFact: true,
  },
];

export function getAppTimelineMilestones(app: ApplicationItem): TimelineMilestone[] {
  const baseStage: TimelineMilestone['stage'] =
    app.status === 'published'
      ? 'active'
      : app.status === 'in_development'
      ? 'design'
      : 'planned';

  return [
    {
      id: `${app.id}-origin`,
      dateLabel: { en: '2026 Ecosystem Lineup', ar: '٢٠٢٦ · ضمن منظومة Family Apps' },
      title: {
        en: `${app.name.en} Identity & Purpose Defined`,
        ar: `تحديد هوية وغاية تطبيق ${app.name.ar}`,
      },
      summary: app.tagline,
      stage: 'founded',
      verifiedFact: true,
    },
    {
      id: `${app.id}-current`,
      dateLabel: {
        en:
          app.status === 'published'
            ? 'Current · Product Showcase'
            : app.status === 'in_development'
            ? 'Current · Active Development'
            : 'Current · Concept Stage',
        ar:
          app.status === 'published'
            ? 'الحالة الراهنة · جاهز للعرض'
            : app.status === 'in_development'
            ? 'الحالة الراهنة · قيد التطوير'
            : 'الحالة الراهنة · مرحلة التخطيط',
      },
      title: {
        en:
          app.status === 'published'
            ? 'Presentation & Interactive Preview Complete'
            : app.status === 'in_development'
            ? 'Interface Direction & Core Workflow Shaping'
            : 'Educational & Functional Blueprint Stage',
        ar:
          app.status === 'published'
            ? 'اكتمال واجهة العرض والمعاينة التفاعلية'
            : app.status === 'in_development'
            ? 'بناء مسار التجربة وتطوير القدرات الأساسية'
            : 'مرحلة بلورة المفهوم والهيكلية التربوية',
      },
      summary: {
        en: (app.implementedCapabilities?.en ?? app.features.en).slice(0, 2).join(' · '),
        ar: (app.implementedCapabilities?.ar ?? app.features.ar).slice(0, 2).join(' · '),
      },
      stage: baseStage,
      verifiedFact: true,
    },
    {
      id: `${app.id}-next`,
      dateLabel: { en: 'Next Milestone', ar: 'المحطة القادمة' },
      title: {
        en: app.downloadUrl
          ? 'Verified Package Available'
          : 'Awaiting Official Package Verification',
        ar: app.downloadUrl
          ? 'الحزمة الرسمية متاحة للتحميل'
          : 'بانتظار اعتماد وربط الحزمة الرسمية',
      },
      summary: {
        en:
          app.plannedCapabilities?.en?.[0] ||
          'Official download link will be added once the finalized release package is published.',
        ar:
          app.plannedCapabilities?.ar?.[0] ||
          'سيتم إتاحة رابط التحميل الرسمي فور اعتماد النسخة النهائية وإطلاقها.',
      },
      stage: 'planned',
      verifiedFact: true,
    },
  ];
}

export const GUIDED_UNIVERSE_TOUR: GuidedTourStep[] = [
  {
    id: 'tour-welcome',
    focusAppId: null,
    showRelationships: false,
    visualState: 'overview',
    title: {
      en: 'Welcome to Family Universe',
      ar: 'مرحباً بك في عالم Family Universe',
    },
    body: {
      en: 'This interactive environment maps the entire Family Apps ecosystem around one shared identity, where each destination has its own purpose and character.',
      ar: 'تربط هذه الخريطة التفاعلية كافة تطبيقات منظومة Family Apps حول هوية مركزية واحدة، مع الحفاظ على الطابع الخاص لكل تطبيق.',
    },
  },
  {
    id: 'tour-featured-wird',
    focusAppId: 'wird',
    showRelationships: false,
    visualState: 'focus',
    title: {
      en: 'Spotlight Destination · WIRD',
      ar: 'الوجهة المميزة · تطبيق وِرد',
    },
    body: {
      en: 'WIRD anchors the Daily Rhythm sector with calm morning and evening remembrance experiences crafted in serene emerald and warm ivory.',
      ar: 'يتصدر تطبيق وِرد مسار الإيقاع اليومي لتقديم تجربة هادئة ومنظمة للأذكار الصباحية والمسائية دون تشتيت.',
    },
  },
  {
    id: 'tour-utilities',
    focusAppId: 'my-stories',
    showRelationships: false,
    visualState: 'focus',
    title: {
      en: 'Focused Utilities · My Stories & FLASH',
      ar: 'أدوات عملية · My Stories وFLASH',
    },
    body: {
      en: 'Practical phone companions focused cleanly on local WhatsApp status saving and honest storage awareness—zero exaggerated claims.',
      ar: 'أدوات واضحة تساعد المستخدم على حفظ حالات واتساب محلياً وفهم استهلاك مساحة التخزين بشفافية كاملة.',
    },
  },
  {
    id: 'tour-language-learning',
    focusAppId: 'letter-challenge',
    showRelationships: true,
    visualState: 'discovery',
    title: {
      en: 'Meaningful Ecosystem Relationships',
      ar: 'الروابط والتكامل داخل المنظومة',
    },
    body: {
      en: 'Notice how Letter Challenge pairs naturally with Ta’beeri and Darna AI across language discovery, structured writing, and guided learning.',
      ar: 'لاحظ الترابط الدلالي بين تحدي الأحرف ومشروع تعبيري ودارنا AI في اكتشاف المفردات والكتابة والتعلم.',
    },
  },
  {
    id: 'tour-family-ai',
    focusAppId: 'family-app',
    showRelationships: true,
    visualState: 'focus',
    title: {
      en: 'Private Spaces & Future Concepts',
      ar: 'المساحات الخاصة والمشاريع القادمة',
    },
    body: {
      en: 'Projects like Family App, Ta’beeri, and Darna AI communicate their honest stage transparently while ready for verified future releases.',
      ar: 'توضح مشاريع مثل تطبيق العائلة وتعبيري ودارنا AI مرحلتها التطويرية بصدق ووضوح تام بانتظار الإطلاق الرسمي.',
    },
  },
  {
    id: 'tour-free',
    focusAppId: null,
    showRelationships: true,
    visualState: 'exploration',
    title: {
      en: 'Your Turn to Explore',
      ar: 'الآن حان دورك للاستكشاف الحر',
    },
    body: {
      en: 'Zoom, pan, search by keyword, filter by discipline, or select any product node to open its full Product Launch Theater.',
      ar: 'كبّر الخريطة، اسحب للتنقل، ابحث بالكلمات المفتاحية، أو اختر أي تطبيق لفتح مسرح الإطلاق التفاعلي الخاص به.',
    },
  },
];

export function filterUniverseNodes(
  nodes: UniverseNodeLayout[],
  query: string,
  discoveryMode: UniverseDiscoveryMode,
  category: AppCategory | 'all'
): UniverseNodeLayout[] {
  const q = query.trim().toLowerCase();

  return nodes.filter(({ app }) => {
    if (category !== 'all' && app.category !== category) {
      return false;
    }

    if (discoveryMode === 'featured' && !app.featured) {
      return false;
    }

    if (discoveryMode === 'available' && app.status !== 'published') {
      return false;
    }

    if (
      discoveryMode === 'upcoming' &&
      app.status !== 'in_development' &&
      app.status !== 'planned'
    ) {
      return false;
    }

    if (discoveryMode === 'updated') {
      // Highlights featured, published utilities, or recently extended custom/active entries
      if (!app.featured && app.status === 'planned') return false;
    }

    if (!q) return true;

    const haystacks = [
      app.name.en,
      app.name.ar,
      app.tagline.en,
      app.tagline.ar,
      app.description.en,
      app.description.ar,
      app.category,
      app.status,
      app.intendedAudience?.en ?? '',
      app.intendedAudience?.ar ?? '',
      ...app.features.en,
      ...app.features.ar,
    ];

    return haystacks.some((item) => item.toLowerCase().includes(q));
  });
}
