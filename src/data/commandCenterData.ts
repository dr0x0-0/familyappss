import type {
  CommandAppearanceSettings,
  CommandIdentityProfile,
  CommandLayoutSettings,
  CommandMotionConfig,
  CommandTabId,
  CommandWelcomeSettings,
  CustomMotionProfile,
  DeveloperPreferencesDoc,
  GeneratedGreeting,
  HomeWidgetLayoutItem,
  MotionPresetId,
  PerformanceMode,
  SavedLayoutPreset,
  SessionFocusArea,
  WelcomeCadence,
  WelcomeGreetingContext,
} from '../types/commandCenter';

export interface MotionPresetDefinition {
  id: MotionPresetId;
  nameEn: string;
  nameAr: string;
  taglineEn: string;
  taglineAr: string;
  geometrySummaryEn: string;
  geometrySummaryAr: string;
  swatchColors: [string, string, string];
  defaults: CommandMotionConfig;
}

export const DASHBOARD_MOTION_PRESETS: MotionPresetDefinition[] = [
  {
    id: 'emerald_atmosphere',
    nameEn: 'A. Emerald Atmosphere',
    nameAr: 'أ. أجواء الزمرد الهادئة',
    taglineEn: 'Signature Family Apps emerald mist, botanical dust & subtle golden contours.',
    taglineAr: 'ضباب زمردي متدرج مستوحى من هوية Family Apps مع غبار ذهبي وخطوط هادئة.',
    geometrySummaryEn: 'Soft mist plumes + gentle drifting motes',
    geometrySummaryAr: 'هالات ضبابية ناعمة + ذرات ذهبية بطيئة',
    swatchColors: ['#174D38', '#10382A', '#C6A96A'],
    defaults: {
      presetId: 'emerald_atmosphere',
      intensity: 62,
      speed: 0.9,
      backgroundMovement: 60,
      particleDensity: 45,
      glowIntensity: 55,
      parallaxStrength: 35,
      transitionDurationMs: 260,
      hoverStyle: 'lift',
      entranceAnimation: 'fade_rise',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: false,
      cardMotion: 'subtle',
      depthEffects: true,
    },
  },
  {
    id: 'aurora_flow',
    nameEn: 'B. Aurora Flow',
    nameAr: 'ب. تدفق الشفق القطبي',
    taglineEn: 'Sweeping layered ribbons blending deep teal, forest emerald, and warm amber.',
    taglineAr: 'أشرطة لونية متموجة تمزج الفيروزي العميق بالزمرد والعنبر الدافئ.',
    geometrySummaryEn: 'Harmonic sine-wave aurora bands',
    geometrySummaryAr: 'موجات شفقية متناغمة متعددة الطبقات',
    swatchColors: ['#0F766E', '#174D38', '#D4A853'],
    defaults: {
      presetId: 'aurora_flow',
      intensity: 75,
      speed: 1.05,
      backgroundMovement: 82,
      particleDensity: 30,
      glowIntensity: 70,
      parallaxStrength: 48,
      transitionDurationMs: 320,
      hoverStyle: 'glow',
      entranceAnimation: 'fade_rise',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: true,
      cardMotion: 'responsive',
      depthEffects: true,
    },
  },
  {
    id: 'particle_universe',
    nameEn: 'C. Particle Universe',
    nameAr: 'ج. كون الجسيمات المضيئة',
    taglineEn: 'Orbital particle field with luminous star clusters that react to pointer drift.',
    taglineAr: 'حقل جسيمات مداري بعناقيد ضوئية تتجاوب بانسيابية مع حركة المؤشر.',
    geometrySummaryEn: 'Floating particle constellations & trails',
    geometrySummaryAr: 'كوكبة جسيمات عائمة ومسارات ناعمة',
    swatchColors: ['#1E3A5F', '#174D38', '#E9C46A'],
    defaults: {
      presetId: 'particle_universe',
      intensity: 80,
      speed: 1.1,
      backgroundMovement: 70,
      particleDensity: 85,
      glowIntensity: 62,
      parallaxStrength: 60,
      transitionDurationMs: 240,
      hoverStyle: 'scale',
      entranceAnimation: 'spring_pop',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: false,
      cardMotion: 'responsive',
      depthEffects: true,
    },
  },
  {
    id: 'neural_network',
    nameEn: 'D. Neural Network',
    nameAr: 'د. الشبكة العصبية التفاعلية',
    taglineEn: 'Interconnected vector nodes with crisp proximity links and subtle signal pulses.',
    taglineAr: 'عقد مترابطة تنسج خطوط اتصال ذكية مع نبضات إشارة خفيفة بين النقاط.',
    geometrySummaryEn: 'Connected vector mesh & pulse signals',
    geometrySummaryAr: 'شبكة عقد مترابطة ونبضات إشارة',
    swatchColors: ['#0B3B2E', '#2A9D8F', '#C6A96A'],
    defaults: {
      presetId: 'neural_network',
      intensity: 72,
      speed: 1.0,
      backgroundMovement: 65,
      particleDensity: 65,
      glowIntensity: 50,
      parallaxStrength: 40,
      transitionDurationMs: 220,
      hoverStyle: 'border',
      entranceAnimation: 'slide_crisp',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: true,
      cardMotion: 'responsive',
      depthEffects: false,
    },
  },
  {
    id: 'geometric_motion',
    nameEn: 'E. Geometric Motion',
    nameAr: 'هـ. الحركة الهندسية الدقيقة',
    taglineEn: 'Architectural wireframes, concentric vector rings, and calibrated blueprint axes.',
    taglineAr: 'أطر هندسية معمارية وحلقات دقيقة متمركزة بطابع مخططات التطوير.',
    geometrySummaryEn: 'Precision vector rings & blueprint lattice',
    geometrySummaryAr: 'حلقات هندسية متحدة المركز وشبكة قياس',
    swatchColors: ['#1C2541', '#174D38', '#C6A96A'],
    defaults: {
      presetId: 'geometric_motion',
      intensity: 64,
      speed: 0.85,
      backgroundMovement: 52,
      particleDensity: 35,
      glowIntensity: 38,
      parallaxStrength: 30,
      transitionDurationMs: 200,
      hoverStyle: 'border',
      entranceAnimation: 'slide_crisp',
      ambientEffects: true,
      cursorEffects: false,
      animatedBorders: true,
      cardMotion: 'subtle',
      depthEffects: true,
    },
  },
  {
    id: 'liquid_glass',
    nameEn: 'F. Liquid Glass',
    nameAr: 'و. الزجاج السائل المنكسر',
    taglineEn: 'Smooth morphing glass forms with soft specular highlights and fluid curves.',
    taglineAr: 'أشكال زجاجية انسيابية متغيرة التموضع مع انعكاسات ضوئية هادئة.',
    geometrySummaryEn: 'Morphing organic glass lobes & specular edges',
    geometrySummaryAr: 'تشكيلات زجاجية عضوية ناعمة التموّج',
    swatchColors: ['#134E4A', '#3B7A57', '#F3E5AB'],
    defaults: {
      presetId: 'liquid_glass',
      intensity: 70,
      speed: 0.95,
      backgroundMovement: 76,
      particleDensity: 25,
      glowIntensity: 68,
      parallaxStrength: 55,
      transitionDurationMs: 300,
      hoverStyle: 'glow',
      entranceAnimation: 'fade_rise',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: true,
      cardMotion: 'responsive',
      depthEffects: true,
    },
  },
  {
    id: 'cinematic_depth',
    nameEn: 'G. Cinematic Depth',
    nameAr: 'ز. العمق السينمائي المتعدد',
    taglineEn: 'Deep spatial horizon layers responding dynamically to perspective and pointer depth.',
    taglineAr: 'طبقات أفق مكانية متعددة العمق تتجاوب بمنظور ثلاثي هادئ.',
    geometrySummaryEn: 'Multi-plane spatial depth & horizon arcs',
    geometrySummaryAr: 'طبقات عمق منظوري وأقواس أفق واسعة',
    swatchColors: ['#091E17', '#1B4332', '#D4AF37'],
    defaults: {
      presetId: 'cinematic_depth',
      intensity: 84,
      speed: 0.8,
      backgroundMovement: 68,
      particleDensity: 50,
      glowIntensity: 74,
      parallaxStrength: 85,
      transitionDurationMs: 340,
      hoverStyle: 'lift',
      entranceAnimation: 'spring_pop',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: true,
      cardMotion: 'responsive',
      depthEffects: true,
    },
  },
  {
    id: 'minimal_motion',
    nameEn: 'H. Minimal Motion',
    nameAr: 'ح. الحركة الدنيا المركّزة',
    taglineEn: 'Clean whisper-quiet architectural grid with instantaneous UI transitions.',
    taglineAr: 'شبكة نظيفة شبه ساكنة واستجابة فورية تمنح أولوية قصوى للتركيز.',
    geometrySummaryEn: 'Static calm luminance & micro-transitions',
    geometrySummaryAr: 'إضاءة ساكنة هادئة وحركة مجهرية ناعمة',
    swatchColors: ['#334155', '#174D38', '#C6A96A'],
    defaults: {
      presetId: 'minimal_motion',
      intensity: 20,
      speed: 0.6,
      backgroundMovement: 12,
      particleDensity: 0,
      glowIntensity: 18,
      parallaxStrength: 0,
      transitionDurationMs: 140,
      hoverStyle: 'border',
      entranceAnimation: 'instant',
      ambientEffects: false,
      cursorEffects: false,
      animatedBorders: false,
      cardMotion: 'static',
      depthEffects: false,
    },
  },
  {
    id: 'developer_matrix',
    nameEn: 'I. Developer Matrix',
    nameAr: 'ط. مصفوفة المطور المعمارية',
    taglineEn: 'Subtle monospaced code streams and precision terminal grid markers in emerald.',
    taglineAr: 'تدفقات رموز هندسية خفيفة بإضاءة زمردية منضبطة غير مشتتة.',
    geometrySummaryEn: 'Calibrated glyph streams & coordinate lines',
    geometrySummaryAr: 'أعمدة رموز منضبطة وإحداثيات تطوير',
    swatchColors: ['#052E16', '#10B981', '#C6A96A'],
    defaults: {
      presetId: 'developer_matrix',
      intensity: 68,
      speed: 1.15,
      backgroundMovement: 72,
      particleDensity: 60,
      glowIntensity: 48,
      parallaxStrength: 20,
      transitionDurationMs: 180,
      hoverStyle: 'border',
      entranceAnimation: 'slide_crisp',
      ambientEffects: true,
      cursorEffects: false,
      animatedBorders: true,
      cardMotion: 'subtle',
      depthEffects: false,
    },
  },
  {
    id: 'ambient_nature',
    nameEn: 'J. Ambient Nature',
    nameAr: 'ي. نسيم الطبيعة المضيئة',
    taglineEn: 'Sunlight shafts filtered through botanical canopy contours with slow floating pollen.',
    taglineAr: 'حزم ضوء طبيعي دافئة تتسلل بهدوء مع حركة ذرات ناعمة في الهواء.',
    geometrySummaryEn: 'Warm sunlight beams & drifting amber pollen',
    geometrySummaryAr: 'أشعة ضوء دافئة وذرات عائمة بطيئة',
    swatchColors: ['#1A4331', '#52796F', '#E2C07D'],
    defaults: {
      presetId: 'ambient_nature',
      intensity: 54,
      speed: 0.72,
      backgroundMovement: 48,
      particleDensity: 40,
      glowIntensity: 58,
      parallaxStrength: 35,
      transitionDurationMs: 280,
      hoverStyle: 'lift',
      entranceAnimation: 'fade_rise',
      ambientEffects: true,
      cursorEffects: true,
      animatedBorders: false,
      cardMotion: 'subtle',
      depthEffects: true,
    },
  },
];

export const BUILT_IN_CUSTOM_MOTION_STARTERS: CustomMotionProfile[] = [
  {
    id: 'starter-night-atelier',
    name: 'Emerald Night Focus (Built-in)',
    config: DASHBOARD_MOTION_PRESETS[0].defaults,
    isBuiltInStarter: true,
    updatedAtMs: 0,
  },
  {
    id: 'starter-kinetic-stage',
    name: 'Aurora Showcase (Built-in)',
    config: DASHBOARD_MOTION_PRESETS[1].defaults,
    isBuiltInStarter: true,
    updatedAtMs: 0,
  },
];

export const DEFAULT_IDENTITY_PROFILE: CommandIdentityProfile = {
  displayName: 'Mohammed Elsir',
  roleTitleEn: 'Founder & Lead Architect · Family Apps',
  roleTitleAr: 'المؤسس ومهندس المنظومة · Family Apps',
  statusNoteEn: 'Building calm, reliable digital products',
  statusNoteAr: 'تطوير منتجات رقمية هادئة وعملية',
  avatarInitials: 'ME',
  avatarTone: 'emerald',
  showIdentityCard: true,
  cardExpanded: true,
};

export const DEFAULT_WELCOME_SETTINGS: CommandWelcomeSettings = {
  cadence: 'every_entry',
  showWelcomePanel: true,
  showExitSummary: true,
  sessionFocus: 'product_development',
};

export const DEFAULT_APPEARANCE_SETTINGS: CommandAppearanceSettings = {
  themeMode: 'light',
  accentKey: 'emerald',
  customAccentHex: '#174D38',
  backgroundIntensity: 70,
  surfaceTransparency: 94,
  borderStrength: 14,
  cardDepth: 1,
  cornerRadiusPx: 16,
  shadowIntensity: 32,
  typographyScale: 100,
  density: 'spacious',
  navLayout: 'sidebar',
  performanceMode: 'balanced',
};

export const DEFAULT_WIDGETS_LAYOUT: HomeWidgetLayoutItem[] = [
  { id: 'welcome_banner', visible: true, span: 'full' },
  { id: 'continue_work', visible: true, span: 'half' },
  { id: 'quick_actions', visible: true, span: 'half' },
  { id: 'ecosystem_overview', visible: true, span: 'full' },
  { id: 'personal_notes', visible: true, span: 'half' },
  { id: 'recent_activity', visible: true, span: 'half' },
  { id: 'workspace_status', visible: true, span: 'full' },
];

export const BUILT_IN_LAYOUT_PRESETS: SavedLayoutPreset[] = [
  {
    id: 'layout-balanced-hq',
    name: 'Command HQ Default (Built-in)',
    widgets: DEFAULT_WIDGETS_LAYOUT,
    navLayout: 'sidebar',
    density: 'spacious',
    isBuiltInStarter: true,
  },
  {
    id: 'layout-compact-builder',
    name: 'Compact Builder View (Built-in)',
    widgets: [
      { id: 'welcome_banner', visible: true, span: 'full' },
      { id: 'quick_actions', visible: true, span: 'half' },
      { id: 'personal_notes', visible: true, span: 'half' },
      { id: 'ecosystem_overview', visible: true, span: 'full' },
      { id: 'recent_activity', visible: true, span: 'half' },
      { id: 'continue_work', visible: true, span: 'half' },
      { id: 'workspace_status', visible: false, span: 'full' },
    ],
    navLayout: 'top',
    density: 'compact',
    isBuiltInStarter: true,
  },
];

export const DEFAULT_LAYOUT_SETTINGS: CommandLayoutSettings = {
  widgets: DEFAULT_WIDGETS_LAYOUT,
  pinnedTools: ['catalog', 'blob', 'site_editor', 'color_lab', 'analytics', 'support'],
  savedLayouts: BUILT_IN_LAYOUT_PRESETS,
  lastActiveTab: 'home',
  lastEditedLabelEn: 'Ecosystem Overview & Command Home',
  lastEditedLabelAr: 'نظرة المنظومة ومركز القيادة',
};

export function createDefaultPreferences(ownerId: string, fallbackName?: string | null): DeveloperPreferencesDoc {
  const cleanName = fallbackName?.trim() || DEFAULT_IDENTITY_PROFILE.displayName;
  const initials = cleanName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'ME';

  return {
    id: ownerId,
    ownerId,
    identity: {
      ...DEFAULT_IDENTITY_PROFILE,
      displayName: cleanName,
      avatarInitials: initials.slice(0, 4),
    },
    welcome: { ...DEFAULT_WELCOME_SETTINGS },
    appearance: { ...DEFAULT_APPEARANCE_SETTINGS },
    motionStudio: { ...DASHBOARD_MOTION_PRESETS[0].defaults },
    customMotionProfiles: [...BUILT_IN_CUSTOM_MOTION_STARTERS],
    layout: {
      ...DEFAULT_LAYOUT_SETTINGS,
      widgets: DEFAULT_WIDGETS_LAYOUT.map((w) => ({ ...w })),
      pinnedTools: [...DEFAULT_LAYOUT_SETTINGS.pinnedTools],
      savedLayouts: BUILT_IN_LAYOUT_PRESETS.map((l) => ({
        ...l,
        widgets: l.widgets.map((w) => ({ ...w })),
      })),
    },
    updatedAtMs: Date.now(),
  };
}

export const SESSION_FOCUS_LABELS: Record<
  SessionFocusArea,
  { en: string; ar: string; descEn: string; descAr: string }
> = {
  product_development: {
    en: 'Product Development',
    ar: 'تطوير المنتجات',
    descEn: 'Core architecture, builds, and feature refinement',
    descAr: 'البنية الهندسية، الإصدارات، وتحسين الخصائص',
  },
  website_improvements: {
    en: 'Website Improvements',
    ar: 'تحسين الموقع العام',
    descEn: 'Landing showcase, Universe experience, and performance',
    descAr: 'الواجهة العامة، تجربة الكون التفاعلي، وسرعة التصفح',
  },
  application_management: {
    en: 'Application Management',
    ar: 'إدارة التطبيقات والإصدارات',
    descEn: 'Catalog records, stages, download links, and Blob releases',
    descAr: 'سجل التطبيقات، مراحل التطوير، وروابط التحميل الرسمية',
  },
  visual_design: {
    en: 'Visual Design & Motion',
    ar: 'التصميم البصري والحركة',
    descEn: 'Theme identity, contrast harmony, and motion choreography',
    descAr: 'الهوية اللونية، توازن التباين، وإيقاع الحركة',
  },
  content_preparation: {
    en: 'Content & Articles',
    ar: 'إعداد المحتوى والمقالات',
    descEn: 'Executive articles, release stories, and application reviews',
    descAr: 'المقالات الرسمية، توثيق المنتجات، وتقييمات التطبيقات',
  },
  maintenance: {
    en: 'Maintenance & Review',
    ar: 'المراجعة والصيانة',
    descEn: 'Inquiries triage, security checks, and published config audit',
    descAr: 'فرز الرسائل، مراجعة الإعدادات المنشورة، وفحص الجاهزية',
  },
};

// ---------------------------------------------------------------------------
// Authentic Dynamic Greeting Engine (32+ Natural Bilingual Variations)
// ---------------------------------------------------------------------------
interface GreetingTemplate {
  headlineAr: (name: string) => string;
  headlineEn: (name: string) => string;
  sublineAr: string;
  sublineEn: string;
}

const MORNING_GREETINGS: GreetingTemplate[] = [
  {
    headlineAr: (n) => `صباح النشاط يا ${n} — بداية هادئة ومنظّمة ليوم جديد`,
    headlineEn: (n) => `Good morning, ${n} — a crisp start for a focused build`,
    sublineAr: 'مساحة قيادة Family Apps جاهزة لترتيب أولوياتك اليوم بهدوء ووضوح.',
    sublineEn: 'Your Family Apps command workspace is ready for calm, deliberate work.',
  },
  {
    headlineAr: (n) => `صباح الخير يا ${n}، قهوتك جاهزة ومنظومتك بين يديك`,
    headlineEn: (n) => `Morning ${n} — coffee ready, ecosystem standing by`,
    sublineAr: 'كل خطوة تطوير دقيقة تصنع منتجاً يبقى أثره طويلاً.',
    sublineEn: 'Every quiet engineering refinement today strengthens the whole product family.',
  },
  {
    headlineAr: (n) => `إشراقة تطوير جديدة يا ${n}`,
    headlineEn: (n) => `Fresh morning canvas, ${n}`,
    sublineAr: 'ما التطبيق أو الفكرة التي تستحق لمستك الأولى هذا الصباح؟',
    sublineEn: 'Which product or refinement deserves your first focus this morning?',
  },
  {
    headlineAr: (n) => `أهلاً بك في صباح Family Apps يا ${n}`,
    headlineEn: (n) => `Welcome to the morning studio, ${n}`,
    sublineAr: 'الأفكار الكبيرة تبدأ بتركيز بسيط وصفحة عمل مرتّبة.',
    sublineEn: 'Strong ecosystems grow from calm workspaces and clean shipping habits.',
  },
  {
    headlineAr: (n) => `صباح الإلهام والانضباط يا ${n}`,
    headlineEn: (n) => `Morning momentum, ${n}`,
    sublineAr: 'أنت لا تدير موقعاً فقط — أنت تبني منظومة متكاملة بهويتك الخاصة.',
    sublineEn: 'You are not merely managing pages — you are shaping an original product ecosystem.',
  },
  {
    headlineAr: (n) => `صباح النور يا ${n} — يوم مثمر في مختبر المنظومة`,
    headlineEn: (n) => `Bright morning in the Command Lab, ${n}`,
    sublineAr: 'اختر مسار تركيزك الحالي وابدأ من حيث توقفت آخر مرة.',
    sublineEn: 'Pick your session focus and pick up right where you left off.',
  },
];

const AFTERNOON_GREETINGS: GreetingTemplate[] = [
  {
    headlineAr: (n) => `أهلاً بك في مقر القيادة يا ${n}`,
    headlineEn: (n) => `Welcome back to headquarters, ${n}`,
    sublineAr: 'منتصف اليوم وقت مثالي لمراجعة التطبيقات وضبط تفاصيل التجربة.',
    sublineEn: 'Midday is ideal for reviewing active builds and refining product details.',
  },
  {
    headlineAr: (n) => `طاب مساؤك يا ${n} — جاهز لجولة تطوير مركّزة؟`,
    headlineEn: (n) => `Good afternoon, ${n} — ready for a focused sprint?`,
    sublineAr: 'يمكنك تفعيل وضع التركيز في أي لحظة لعزل المشتتات والعمل بعمق.',
    sublineEn: 'Switch on Focus Mode whenever you want distraction-free execution.',
  },
  {
    headlineAr: (n) => `حضور متجدد يا ${n} في مركز قيادة Family Apps`,
    headlineEn: (n) => `Steady progress this afternoon, ${n}`,
    sublineAr: 'كل تحسين صغير في التصميم أو الاستقرار يرفع قيمة المنظومة بأكملها.',
    sublineEn: 'Small structural polish compounds across every app in the Family.',
  },
  {
    headlineAr: (n) => `مرحباً يا ${n} — الأدوات جاهزة لأي تعديل أو إطلاق`,
    headlineEn: (n) => `Afternoon check-in, ${n} — tools synced and ready`,
    sublineAr: 'راجع الرسائل الواردة، أو حدّث بطاقات التطبيقات، أو افتح استوديو الحركة.',
    sublineEn: 'Triage new inquiries, update catalog entries, or refine the motion engine.',
  },
  {
    headlineAr: (n) => `نصف يوم حافل بالإنجاز يا ${n}`,
    headlineEn: (n) => `Midday builder desk ready, ${n}`,
    sublineAr: 'تذكّر أن التناسق والبساطة هما ما يميز منتجاتك أمام المستخدمين.',
    sublineEn: 'Clarity and restraint remain the signature of every Family Apps release.',
  },
  {
    headlineAr: (n) => `تحية طيبة يا ${n} — لنصنع تقدماً ملموساً الآن`,
    headlineEn: (n) => `Good to see you back, ${n}`,
    sublineAr: 'استكمل آخر مسار عمل أو دوّن ملاحظة سريعة لمهام المرحلة القادمة.',
    sublineEn: 'Resume your recent section or capture a private architectural note.',
  },
];

const EVENING_GREETINGS: GreetingTemplate[] = [
  {
    headlineAr: (n) => `مساء الإتقان الهادئ يا ${n}`,
    headlineEn: (n) => `Calm evening craftsmanship, ${n}`,
    sublineAr: 'ساعات المساء غالباً ما تخرج أدق التفاصيل وأجمل الأفكار المعمارية.',
    sublineEn: 'Quiet evening hours often bring the sharpest architectural clarity.',
  },
  {
    headlineAr: (n) => `أهلاً بك في جلسة المساء يا ${n}`,
    headlineEn: (n) => `Welcome to your evening session, ${n}`,
    sublineAr: 'الواجهة مظبوطة لراحتك — يمكنك التبديل للوضع الداكن بضغطة واحدة إن أردت.',
    sublineEn: 'Keep the pace calm — switch into Dark Command theme anytime you prefer.',
  },
  {
    headlineAr: (n) => `مساء الخير يا ${n}، وقت مناسب للترتيب والمراجعة النهائية`,
    headlineEn: (n) => `Good evening, ${n} — ideal hour for polish and review`,
    sublineAr: 'نظرة سريعة على الكتالوج والملاحظات الخاصة تختصر عليك الكثير غداً.',
    sublineEn: 'Organizing notes and catalog updates tonight makes tomorrow effortless.',
  },
  {
    headlineAr: (n) => `سهرة تطوير أنيقة في انتظارك يا ${n}`,
    headlineEn: (n) => `Quiet night deck open, ${n}`,
    sublineAr: 'جرّب تعديل إيقاع الحركة أو دوّن أفكار الإصدار القادم بهدوء.',
    sublineEn: 'Tune dashboard motion softly or sketch notes for the next milestone.',
  },
  {
    headlineAr: (n) => `مساء الإبداع يا ${n} — منظومة Family Apps في سكونها المضيء`,
    headlineEn: (n) => `Evening flow in Family Apps HQ, ${n}`,
    sublineAr: 'بناء التقنية الجيدة رحلة مستمرة؛ خذ وقتك في صقل ما يستحق.',
    sublineEn: 'Thoughtful software takes patience — refine what matters at your own rhythm.',
  },
  {
    headlineAr: (n) => `حياك الله في هذه الساعة الهادئة يا ${n}`,
    headlineEn: (n) => `Late-hour focus desk ready, ${n}`,
    sublineAr: 'كل تغيير يُحفظ بأمان لحسابك المالك فقط.',
    sublineEn: 'Your workspace preferences and private notes stay synced exclusively to your owner profile.',
  },
];

const RETURNING_GREETINGS: GreetingTemplate[] = [
  {
    headlineAr: (n) => `عوداً حميداً يا ${n} — سعيد بعودتك لنفس وتيرة العمل`,
    headlineEn: (n) => `Welcome back, ${n} — picking up the thread smoothly`,
    sublineAr: 'كل تبويباتك وملاحظاتك في انتظارك كما تركتها تماماً.',
    sublineEn: 'Your pinned shortcuts and workspace context remain right where you left them.',
  },
  {
    headlineAr: (n) => `أهلاً من جديد يا ${n}`,
    headlineEn: (n) => `Back in the Command Center, ${n}`,
    sublineAr: 'جولة سريعة أخرى تجعل كل تفصيلة أقرب للكمال.',
    sublineEn: 'Another focused pass brings every product detail closer to finish.',
  },
  {
    headlineAr: (n) => `مرحباً بعودتك اليوم يا ${n}`,
    headlineEn: (n) => `Good to have you back today, ${n}`,
    sublineAr: 'يمكنك الانتقال مباشرة إلى آخر قسم كنت تعمل عليه من البطاقة بالأسفل.',
    sublineEn: 'Jump straight back into your previous workspace section anytime.',
  },
  {
    headlineAr: (n) => `استكمال جميل لرحلة اليوم يا ${n}`,
    headlineEn: (n) => `Continuing today's flow, ${n}`,
    sublineAr: 'الأدوات السريعة بالأسفل مختصرة لتمنحك وصولاً فورياً بدون خطوات زائدة.',
    sublineEn: 'Your pinned developer tools stay one click away.',
  },
];

const WEEKEND_GREETINGS: GreetingTemplate[] = [
  {
    headlineAr: (n) => `عطلة أسبوع ملهمة يا ${n} — بناء بلا استعجال`,
    headlineEn: (n) => `Unhurried weekend crafting, ${n}`,
    sublineAr: 'نهاية الأسبوع مساحة ممتازة للتجارب البصرية أو تنظيم الأفكار الجديدة.',
    sublineEn: 'Weekends offer unhurried room for visual experiments and fresh ideas.',
  },
  {
    headlineAr: (n) => `أهلاً بك في جلسة نهاية الأسبوع يا ${n}`,
    headlineEn: (n) => `Weekend studio session, ${n}`,
    sublineAr: 'اعمل بالقدر الذي يسعدك دون ضغط جداول — المقر جاهز دائماً.',
    sublineEn: 'Build at your own comfortable pace — headquarters is always ready.',
  },
];

export function generateDynamicGreeting(ctx: WelcomeGreetingContext): GeneratedGreeting {
  const hour = ctx.now.getHours();
  const day = ctx.now.getDay(); // 5 = Friday, 6 = Saturday
  const dayPart: 'morning' | 'afternoon' | 'evening' =
    hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'evening';

  const isWeekend = day === 5 || day === 6;

  // Build candidate pool strictly from real temporal & visit signals
  const pool: GreetingTemplate[] = [];
  if (dayPart === 'morning') pool.push(...MORNING_GREETINGS);
  else if (dayPart === 'afternoon') pool.push(...AFTERNOON_GREETINGS);
  else pool.push(...EVENING_GREETINGS);

  if (ctx.isReturningSameDay) {
    pool.push(...RETURNING_GREETINGS);
  }
  if (isWeekend) {
    pool.push(...WEEKEND_GREETINGS);
  }

  // Deterministic yet lively rotation across days, hours, and session offset (never changing mid-render)
  const seedBase =
    ctx.now.getFullYear() * 367 +
    ctx.now.getMonth() * 31 +
    ctx.now.getDate() * 7 +
    ctx.now.getHours() +
    (ctx.seedOffset ?? 0);

  const chosen = pool[Math.abs(seedBase) % pool.length] ?? MORNING_GREETINGS[0];
  const cleanName = ctx.displayName.trim() || 'Mohammed Elsir';

  // Strictly truthful context badge based only on actual app/inquiry/note counts
  let contextBadge = '';
  if (ctx.lang === 'ar') {
    if (ctx.newInquiriesCount > 0) {
      contextBadge = `${ctx.appsCount} تطبيقات في الدليل · ${ctx.newInquiriesCount} رسائل جديدة بانتظار المراجعة`;
    } else if (ctx.pinnedNotesCount > 0) {
      contextBadge = `${ctx.appsCount} تطبيقات في الدليل · ${ctx.pinnedNotesCount} ملاحظات مثبّتة`;
    } else if (ctx.isFirstVisitToday) {
      contextBadge = `أول دخول اليوم · ${ctx.appsCount} تطبيقات نشطة في المنظومة`;
    } else {
      contextBadge = `الجلسة النشطة · ${ctx.appsCount} تطبيقات في الدليل`;
    }
  } else {
    if (ctx.newInquiriesCount > 0) {
      contextBadge = `${ctx.appsCount} apps in directory · ${ctx.newInquiriesCount} new inquiries waiting`;
    } else if (ctx.pinnedNotesCount > 0) {
      contextBadge = `${ctx.appsCount} apps in directory · ${ctx.pinnedNotesCount} pinned notes`;
    } else if (ctx.isFirstVisitToday) {
      contextBadge = `First entry today · ${ctx.appsCount} apps tracked`;
    } else {
      contextBadge = `Active session · ${ctx.appsCount} apps tracked`;
    }
  }

  return {
    headline: ctx.lang === 'ar' ? chosen.headlineAr(cleanName) : chosen.headlineEn(cleanName),
    subline: ctx.lang === 'ar' ? chosen.sublineAr : chosen.sublineEn,
    contextBadge,
    dayPart,
  };
}

export function shouldDisplayWelcomeOnEntry(
  cadence: WelcomeCadence,
  alreadyDismissedThisMount: boolean,
  todayKey: string,
  lastSeenDayKey: string | null,
  alreadyShownThisBrowserSession: boolean
): boolean {
  if (alreadyDismissedThisMount) return false;
  if (cadence === 'disabled') return false;
  if (cadence === 'every_entry') return !alreadyShownThisBrowserSession;
  if (cadence === 'once_per_day') return lastSeenDayKey !== todayKey;
  if (cadence === 'first_login') return !alreadyShownThisBrowserSession;
  return true;
}

// ---------------------------------------------------------------------------
// Color Contrast Safety & Performance Scaling Helpers
// ---------------------------------------------------------------------------
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [23, 77, 56];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return [23, 77, 56];
  return [r, g, b];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeContrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function resolveAccentTokens(
  accentKey: CommandAppearanceSettings['accentKey'],
  customHex: string,
  isDark: boolean
): { primary: string; onPrimary: string; accent: string; onAccent: string; safeHex: string } {
  if (accentKey === 'gold') {
    return isDark
      ? {
          primary: '#C6A96A',
          onPrimary: '#0B1612',
          accent: '#34D399',
          onAccent: '#06241B',
          safeHex: '#C6A96A',
        }
      : {
          primary: '#8C6D2E',
          onPrimary: '#FFFFFF',
          accent: '#174D38',
          onAccent: '#F7F3E9',
          safeHex: '#8C6D2E',
        };
  }
  if (accentKey === 'neutral') {
    return isDark
      ? {
          primary: '#CBD5E1',
          onPrimary: '#0F172A',
          accent: '#C6A96A',
          onAccent: '#0B1612',
          safeHex: '#CBD5E1',
        }
      : {
          primary: '#1E293B',
          onPrimary: '#FFFFFF',
          accent: '#174D38',
          onAccent: '#FFFFFF',
          safeHex: '#1E293B',
        };
  }
  if (accentKey === 'custom' && /^#[0-9a-fA-F]{6}$/.test(customHex)) {
    const contrastWhite = computeContrastRatio(customHex, '#FFFFFF');
    const contrastDark = computeContrastRatio(customHex, '#0B1612');
    const onPrimary = contrastWhite >= contrastDark ? '#FFFFFF' : '#0B1612';
    return {
      primary: customHex,
      onPrimary,
      accent: isDark ? '#D4B778' : '#C6A96A',
      onAccent: '#0B1612',
      safeHex: customHex,
    };
  }
  // Default Emerald Identity
  return isDark
    ? {
        primary: '#2A9D6F',
        onPrimary: '#041A12',
        accent: '#D4B778',
        onAccent: '#0B1612',
        safeHex: '#2A9D6F',
      }
    : {
        primary: '#174D38',
        onPrimary: '#F7F3E9',
        accent: '#C6A96A',
        onAccent: '#0B1612',
        safeHex: '#174D38',
      };
}

export function scaleMotionForPerformance(
  config: CommandMotionConfig,
  perfMode: PerformanceMode,
  osReducedMotion: boolean,
  focusModeActive: boolean
): {
  effectiveParticleRatio: number;
  allowCanvas: boolean;
  allowCursor: boolean;
  allowGlow: boolean;
  allowBackdropBlur: boolean;
  transitionMs: number;
  effectiveSpeed: number;
} {
  if (osReducedMotion || perfMode === 'reduced') {
    return {
      effectiveParticleRatio: 0,
      allowCanvas: false,
      allowCursor: false,
      allowGlow: false,
      allowBackdropBlur: false,
      transitionMs: 0,
      effectiveSpeed: 0,
    };
  }

  let scale = 1;
  if (perfMode === 'balanced') scale = 0.72;
  if (perfMode === 'efficient') scale = 0.35;
  if (focusModeActive) scale *= 0.45;

  const isMinimal = config.presetId === 'minimal_motion';

  return {
    effectiveParticleRatio: isMinimal ? 0 : Math.min(1, (config.particleDensity / 100) * scale),
    allowCanvas: config.ambientEffects && perfMode !== 'efficient' && (!isMinimal || config.intensity > 35),
    allowCursor: config.cursorEffects && perfMode === 'premium' && !focusModeActive,
    allowGlow: config.glowIntensity > 10 && perfMode !== 'efficient',
    allowBackdropBlur: perfMode === 'premium' || perfMode === 'balanced',
    transitionMs:
      perfMode === 'efficient'
        ? Math.min(140, config.transitionDurationMs)
        : config.transitionDurationMs,
    effectiveSpeed: config.speed * (focusModeActive ? 0.5 : 1),
  };
}

export const COMMAND_TAB_METADATA: Record<
  CommandTabId,
  { labelEn: string; labelAr: string; group: 'workspace' | 'ecosystem' | 'website' | 'system' }
> = {
  home: { labelEn: 'Overview', labelAr: 'نظرة عامة', group: 'workspace' },
  site_editor: { labelEn: 'Website Editor', labelAr: 'محرر الموقع', group: 'website' },
  visual_studio: { labelEn: 'Visual Studio', labelAr: 'الاستوديو البصري', group: 'website' },
  color_lab: { labelEn: 'Color Management', labelAr: 'إدارة الألوان', group: 'website' },
  motion: { labelEn: 'Appearance', labelAr: 'المظهر', group: 'system' },
  appearance: { labelEn: 'Appearance & Layout', labelAr: 'المظهر والتخطيط', group: 'system' },
  profiles_hub: { labelEn: 'Profiles & Experiments', labelAr: 'الملفات والتجارب', group: 'system' },
  catalog: { labelEn: 'Applications', labelAr: 'إدارة التطبيقات', group: 'ecosystem' },
  blob: { labelEn: 'App Repository', labelAr: 'مستودع التطبيقات', group: 'ecosystem' },
  cms: { labelEn: 'CMS & Reviews', labelAr: 'المقالات والتقييمات', group: 'website' },
  promotions: { labelEn: 'Ads & Updates Board', labelAr: 'لوحة الإعلانات والتحديثات', group: 'website' },
  ads: { labelEn: 'Ad Network', labelAr: 'إدارة الإعلانات', group: 'website' },
  inquiries: { labelEn: 'Technical Support', labelAr: 'الدعم الفني', group: 'ecosystem' },
  visitors: { labelEn: 'Visitors', labelAr: 'إدارة الزوار', group: 'ecosystem' },
  subscribers: { labelEn: 'Subscribers', labelAr: 'المشتركون بالبريد', group: 'ecosystem' },
  support: { labelEn: 'Technical Support', labelAr: 'الدعم الفني', group: 'ecosystem' },
  analytics: { labelEn: 'Analytics', labelAr: 'التحليلات', group: 'ecosystem' },
  notes: { labelEn: 'Developer Notes', labelAr: 'ملاحظات المطور', group: 'workspace' },
  activity: { labelEn: 'Activity Log', labelAr: 'سجل النشاط', group: 'workspace' },
  toolbox: { labelEn: 'Developer Toolbox', labelAr: 'صندوق الأدوات', group: 'workspace' },
  settings: { labelEn: 'System Settings', labelAr: 'إعدادات النظام', group: 'system' },
};
