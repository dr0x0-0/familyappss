import type {
  MotionPresetId,
  PerformanceMode,
} from '../types/commandCenter';
import type {
  AnimationLayer,
  ColorTokenKey,
  CreativeStudioDocument,
  CreativeWorkspaceProfile,
  DashboardComponentId,
  DashboardPageId,
  DashboardSectionId,
  ExtendedPersonalizationState,
  FullColorTokens,
  InteractiveEffectId,
  InterfaceTransitionId,
  MotionTimelineTrackConfig,
  SavedColorPalette,
  WelcomeStyleTone,
} from '../types/creativeStudio';
import {
  createDefaultDarkColorTokens,
  createDefaultLightColorTokens,
  generateCohesivePaletteFromAccent,
} from '../utils/colorIntelligence';

// ---------------------------------------------------------------------------
// 1. 20 Genuinely Distinct Ambient Environments
// ---------------------------------------------------------------------------
export interface AmbientEngineDescriptor {
  id: MotionPresetId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  swatches: [string, string, string];
  costTier: 'light' | 'medium' | 'rich';
}

export const AMBIENT_ENGINES_20: AmbientEngineDescriptor[] = [
  {
    id: 'emerald_atmosphere',
    nameEn: '01. Emerald Atmosphere',
    nameAr: '01. أجواء الزمرد الهادئة',
    descEn: 'Soft emerald radial plumes with drifting botanical dust motes.',
    descAr: 'هالات زمردية متدرجة مع ذرات ضوئية ناعمة بطيئة.',
    swatches: ['#174D38', '#10382A', '#C6A96A'],
    costTier: 'light',
  },
  {
    id: 'aurora_flow',
    nameEn: '02. Aurora Flow',
    nameAr: '02. تدفق الشفق القطبي',
    descEn: 'Harmonic multi-band aurora waves undulating across the horizon.',
    descAr: 'أشرطة شفقية متموجة متعددة الطبقات تعبر الخلفية بانسيابية.',
    swatches: ['#0F766E', '#174D38', '#D4A853'],
    costTier: 'medium',
  },
  {
    id: 'particle_universe',
    nameEn: '03. Particle Universe',
    nameAr: '03. كون الجسيمات المضيئة',
    descEn: 'Orbital particle constellations reacting gently to pointer velocity.',
    descAr: 'كوكبة جسيمات مدارية مضيئة تتجاوب مع حركة المؤشر.',
    swatches: ['#1E3A5F', '#174D38', '#E9C46A'],
    costTier: 'rich',
  },
  {
    id: 'neural_network',
    nameEn: '04. Neural Network',
    nameAr: '04. الشبكة العصبية',
    descEn: 'Vector node graph weaving dynamic proximity links and signal pulses.',
    descAr: 'عقد مترابطة تنسج خطوط اتصال ديناميكية ونبضات إشارة.',
    swatches: ['#0B3B2E', '#2A9D8F', '#C6A96A'],
    costTier: 'rich',
  },
  {
    id: 'organic_drift',
    nameEn: '05. Organic Drift',
    nameAr: '05. الانسياب العضوي',
    descEn: 'Smooth rhythmic harmonic ribbons drifting in natural fluid arcs.',
    descAr: 'مسارات منحنية عضوية تتحرك بإيقاع طبيعي هادئ.',
    swatches: ['#1B4332', '#40916C', '#D8F3DC'],
    costTier: 'medium',
  },
  {
    id: 'floating_geometry',
    nameEn: '06. Floating Geometry',
    nameAr: '06. الهندسة العائمة',
    descEn: 'Rotating hollow polygons, diamonds, and calibrated blueprint axes.',
    descAr: 'مضلعات هندسية مفرغة تدور بتوازن مع خطوط قياس دقيقة.',
    swatches: ['#1C2541', '#174D38', '#C6A96A'],
    costTier: 'medium',
  },
  {
    id: 'liquid_motion',
    nameEn: '07. Liquid Motion',
    nameAr: '07. الحركة السائلة',
    descEn: 'Morphing specular liquid ellipses with refracted edge rim glow.',
    descAr: 'أشكال سائلة متغيرة التمدد بانعكاسات حواف مضيئة.',
    swatches: ['#134E4A', '#3B7A57', '#F3E5AB'],
    costTier: 'medium',
  },
  {
    id: 'ambient_shimmer',
    nameEn: '08. Ambient Shimmer',
    nameAr: '08. اللمعان المحيطي',
    descEn: 'Diagonal sheen sweeps glinting across precision micro-tiles.',
    descAr: 'موجات لمعان مائلة تعبر شبكة خلايا هندسية دقيقة.',
    swatches: ['#1E293B', '#C6A96A', '#F8FAFC'],
    costTier: 'light',
  },
  {
    id: 'light_waves',
    nameEn: '09. Light Waves',
    nameAr: '09. موجات الضوء',
    descEn: 'Overlapping standing interference sine crests with luminous peaks.',
    descAr: 'تداخل موجي ضوئي متعدد الترددات بخطوط متوهجة ناعمة.',
    swatches: ['#0F766E', '#34D399', '#FDE68A'],
    costTier: 'medium',
  },
  {
    id: 'soft_nebula',
    nameEn: '10. Soft Nebula',
    nameAr: '10. السديم الناعم',
    descEn: 'Deep volumetric color clouds slowly orbiting the studio canvas.',
    descAr: 'سحب ضبابية متدرجة العمق تدور ببطء في خلفية المساحة.',
    swatches: ['#312E81', '#174D38', '#C6A96A'],
    costTier: 'medium',
  },
  {
    id: 'digital_constellation',
    nameEn: '11. Digital Constellation',
    nameAr: '11. الكوكبة الرقمية',
    descEn: 'Triangulated celestial nodes rotating slowly around an axis.',
    descAr: 'خريطة نجوم رقمية مثلثية تدور ببطء حول محور مركزي.',
    swatches: ['#0C4A6E', '#10B981', '#E2E8F0'],
    costTier: 'rich',
  },
  {
    id: 'flowing_silk',
    nameEn: '12. Flowing Silk',
    nameAr: '12. الحرير المتدفق',
    descEn: 'Layered translucent Bezier silk ribbons rippling smoothly.',
    descAr: 'ستائر حريرية شفافة متموجة بمنحنيات ناعمة ومتداخلة.',
    swatches: ['#174D38', '#8C6D2E', '#F7F3E9'],
    costTier: 'medium',
  },
  {
    id: 'atmospheric_fog',
    nameEn: '13. Atmospheric Fog',
    nameAr: '13. الضباب الجوي',
    descEn: 'Calm horizontal mist strata drifting smoothly at layered speeds.',
    descAr: 'طبقات ضباب أفقية هادئة تنساب بسرعات متدرجة.',
    swatches: ['#1F2937', '#374151', '#C6A96A'],
    costTier: 'light',
  },
  {
    id: 'abstract_rings',
    nameEn: '14. Abstract Rings',
    nameAr: '14. الحلقات المجردة',
    descEn: 'Concentric broken architectural arcs rotating in counter-phase.',
    descAr: 'أقواس دائرية معمارية متحدة المركز تدور باتجاهات متعاكسة.',
    swatches: ['#174D38', '#C6A96A', '#1E293B'],
    costTier: 'light',
  },
  {
    id: 'spatial_grid',
    nameEn: '15. Spatial Grid',
    nameAr: '15. الشبكة المكانية',
    descEn: 'Vanishing-point architectural horizon grid responding to perspective.',
    descAr: 'شبكة منظور ثلاثية الأبعاد تستجيب لحركة المؤشر والعمق.',
    swatches: ['#0F172A', '#174D38', '#38BDF8'],
    costTier: 'medium',
  },
  {
    id: 'chromatic_waves',
    nameEn: '16. Chromatic Waves',
    nameAr: '16. الموجات اللونية',
    descEn: 'Multi-hue harmonic spectrum ribbons with gentle phase shift.',
    descAr: 'موجات طيفية متعددة الألوان بتدرج متناغم متغير الطور.',
    swatches: ['#059669', '#0284C7', '#D97706'],
    costTier: 'medium',
  },
  {
    id: 'minimal_ambient',
    nameEn: '17. Minimal Ambient',
    nameAr: '17. السكون المحيطي',
    descEn: 'Ultra-clean precision dot matrix with subtle luminance breathing.',
    descAr: 'شبكة نقاط مجهرية نظيفة مع تنفس ضوئي خافت غير مشتت.',
    swatches: ['#334155', '#174D38', '#CBD5E1'],
    costTier: 'light',
  },
  {
    id: 'deep_space',
    nameEn: '18. Deep Space',
    nameAr: '18. الفضاء العميق',
    descEn: 'Multi-depth parallax starfield gliding across deep obsidian planes.',
    descAr: 'حقل نجوم متعدد الأعماق يتحرك بمنظور مكاني هادئ.',
    swatches: ['#020617', '#1E293B', '#EAB308'],
    costTier: 'medium',
  },
  {
    id: 'forest_light',
    nameEn: '19. Forest Light',
    nameAr: '19. ضوء الغابة',
    descEn: 'Slanted warm sunlight shafts filtering across drifting amber motes.',
    descAr: 'أشعة ضوء مائلة دافئة تتخلل ذرات ذهبية بطيئة الحركة.',
    swatches: ['#1A4331', '#52796F', '#E2C07D'],
    costTier: 'light',
  },
  {
    id: 'dynamic_mesh',
    nameEn: '20. Dynamic Mesh',
    nameAr: '20. الشبكة الديناميكية',
    descEn: 'Deforming elastic wireframe lattice undulating smoothly over time.',
    descAr: 'شبكة مثلثية مرنة تتموج هندسياً في الزمن الحقيقي.',
    swatches: ['#064E3B', '#10B981', '#FBBF24'],
    costTier: 'rich',
  },
];

// ---------------------------------------------------------------------------
// 2. 16 Interface Transitions
// ---------------------------------------------------------------------------
export interface InterfaceTransitionDescriptor {
  id: InterfaceTransitionId;
  nameEn: string;
  nameAr: string;
  cssClass: string;
  defaultDurationMs: number;
}

export const INTERFACE_TRANSITIONS_16: InterfaceTransitionDescriptor[] = [
  { id: 'cinematic_fade', nameEn: 'Cinematic Fade', nameAr: 'تلاشي سينمائي', cssClass: 'cmd-trans-cinematic-fade', defaultDurationMs: 280 },
  { id: 'smooth_slide', nameEn: 'Smooth Slide', nameAr: 'انزلاق سلس', cssClass: 'cmd-trans-smooth-slide', defaultDurationMs: 260 },
  { id: 'scale_reveal', nameEn: 'Scale Reveal', nameAr: 'ظهور بتمدد لطيف', cssClass: 'cmd-trans-scale-reveal', defaultDurationMs: 240 },
  { id: 'perspective_reveal', nameEn: 'Perspective Reveal', nameAr: 'ظهور منظوري ثلاثي', cssClass: 'cmd-trans-perspective-reveal', defaultDurationMs: 320 },
  { id: 'blur_transition', nameEn: 'Blur Transition', nameAr: 'انتقال بالضبابية', cssClass: 'cmd-trans-blur-transition', defaultDurationMs: 300 },
  { id: 'layered_entrance', nameEn: 'Layered Entrance', nameAr: 'دخول طبقي متدرج', cssClass: 'cmd-trans-layered-entrance', defaultDurationMs: 340 },
  { id: 'staggered_reveal', nameEn: 'Staggered Reveal', nameAr: 'ظهور متتابع', cssClass: 'cmd-trans-staggered-reveal', defaultDurationMs: 320 },
  { id: 'elastic_motion', nameEn: 'Elastic Motion', nameAr: 'حركة مرنة نابضة', cssClass: 'cmd-trans-elastic-motion', defaultDurationMs: 360 },
  { id: 'soft_expansion', nameEn: 'Soft Expansion', nameAr: 'توسع ناعم', cssClass: 'cmd-trans-soft-expansion', defaultDurationMs: 280 },
  { id: 'focus_transition', nameEn: 'Focus Transition', nameAr: 'انتقال التركيز', cssClass: 'cmd-trans-focus-transition', defaultDurationMs: 220 },
  { id: 'depth_shift', nameEn: 'Depth Shift', nameAr: 'تحول العمق', cssClass: 'cmd-trans-depth-shift', defaultDurationMs: 320 },
  { id: 'morph_transition', nameEn: 'Morph Transition', nameAr: 'تحول متماوج', cssClass: 'cmd-trans-morph-transition', defaultDurationMs: 340 },
  { id: 'directional_wipe', nameEn: 'Directional Wipe', nameAr: 'مسح اتجاهي', cssClass: 'cmd-trans-directional-wipe', defaultDurationMs: 280 },
  { id: 'light_sweep', nameEn: 'Light Sweep', nameAr: 'وميض ضوئي عابر', cssClass: 'cmd-trans-light-sweep', defaultDurationMs: 300 },
  { id: 'subtle_rotation', nameEn: 'Subtle Rotation', nameAr: 'استدارة خفيفة', cssClass: 'cmd-trans-subtle-rotation', defaultDurationMs: 280 },
  { id: 'mask_reveal', nameEn: 'Mask Reveal', nameAr: 'كشف بقناع هندسي', cssClass: 'cmd-trans-mask-reveal', defaultDurationMs: 320 },
];

// ---------------------------------------------------------------------------
// 3. 15 Interactive Effects + Compatibility Checker
// ---------------------------------------------------------------------------
export interface InteractiveEffectDescriptor {
  id: InteractiveEffectId;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  gpuCost: 'low' | 'medium' | 'high';
}

export const INTERACTIVE_EFFECTS_15: InteractiveEffectDescriptor[] = [
  { id: 'cursor_spotlight', nameEn: 'Cursor Spotlight', nameAr: 'بؤرة ضوء المؤشر', descEn: 'Soft radial light following pointer coordinates', descAr: 'هالة ضوئية ناعمة تتبع حركة المؤشر', gpuCost: 'medium' },
  { id: 'magnetic_hover', nameEn: 'Magnetic Hover', nameAr: 'جذب مغناطيسي للتحويم', descEn: 'Subtle pull micro-response on primary controls', descAr: 'استجابة جذب لطيفة عند الاقتراب من الأزرار', gpuCost: 'low' },
  { id: 'card_tilt', nameEn: 'Card Tilt', nameAr: 'إمالة البطاقات', descEn: 'Perspective angle shift on interactive cards', descAr: 'إمالة منظورية خفيفة للبطاقات عند التفاعل', gpuCost: 'medium' },
  { id: 'interactive_glow', nameEn: 'Interactive Glow', nameAr: 'توهج تفاعلي', descEn: 'Luminous accent ring appearing on hover', descAr: 'توهج لوني مضيء يظهر حول حدود البطاقة', gpuCost: 'low' },
  { id: 'animated_border', nameEn: 'Animated Border', nameAr: 'حدود متحركة', descEn: 'Dynamic highlighted border sweep on focus/hover', descAr: 'إطار متحرك مضيء حول العناصر النشطة', gpuCost: 'low' },
  { id: 'ripple', nameEn: 'Click Ripple', nameAr: 'موجة النقر', descEn: 'Feedback pulse ring when triggering actions', descAr: 'نبضة انتشار ناعمة عند الضغط على العناصر', gpuCost: 'low' },
  { id: 'hover_lift', nameEn: 'Hover Lift', nameAr: 'رفع عند التحويم', descEn: 'Crisp vertical elevation on surface hover', descAr: 'ارتفاع طفيف ملموس عند المرور بالماوس', gpuCost: 'low' },
  { id: 'depth_parallax', nameEn: 'Depth Parallax', nameAr: 'عمق المنظور', descEn: 'Foreground and ambient planes shift at differential speed', descAr: 'تباين حركة الطبقات بين الخلفية والمحتوى', gpuCost: 'medium' },
  { id: 'liquid_cursor_trail', nameEn: 'Liquid Cursor Trail', nameAr: 'أثر المؤشر السائل', descEn: 'Smooth fading fluid trail behind pointer movement', descAr: 'مسار سائل ناعم يتلاشى خلف حركة المؤشر', gpuCost: 'high' },
  { id: 'focus_halo', nameEn: 'Focus Halo', nameAr: 'هالة التركيز', descEn: 'High-visibility accessible focus illumination', descAr: 'هالة تركيز واضحة تسهل التنقل بلوحة المفاتيح', gpuCost: 'low' },
  { id: 'perspective_surface', nameEn: 'Perspective Surface', nameAr: 'سطح منظوري', descEn: 'Subtle 3D depth plane styling on containers', descAr: 'إبراز عمق ثلاثي الأبعاد للبطاقات الرئيسية', gpuCost: 'medium' },
  { id: 'dynamic_gradient', nameEn: 'Dynamic Gradient', nameAr: 'تدرج ديناميكي', descEn: 'Ambient color shift across primary surfaces', descAr: 'تدرج لوني حي يتغير برقة عبر الخلفية', gpuCost: 'low' },
  { id: 'soft_reflection', nameEn: 'Soft Reflection', nameAr: 'انعكاس زجاجي ناعم', descEn: 'Top-edge specular glass highlight on cards', descAr: 'لمعة علوية رقيقة تحاكي الزجاج المصقول', gpuCost: 'low' },
  { id: 'highlight_sweep', nameEn: 'Highlight Sweep', nameAr: 'مسحة بريق ضوئية', descEn: 'Sheen sweep traversing hovered interactive cards', descAr: 'بريق ضوئي عابر ينزلق على البطاقة عند التحويم', gpuCost: 'low' },
  { id: 'interactive_particles', nameEn: 'Interactive Particles', nameAr: 'جسيمات تفاعلية', descEn: 'Canvas particles gently repelled or attracted by cursor', descAr: 'جسيمات الخلفية تتفاعل مباشرة مع موضع المؤشر', gpuCost: 'high' },
];

export function detectMotionCompatibilityWarnings(
  effects: InteractiveEffectId[],
  layers: AnimationLayer[],
  perfMode: PerformanceMode,
  disableCursorInteractions: boolean
): Array<{ en: string; ar: string }> {
  const warnings: Array<{ en: string; ar: string }> = [];

  if (perfMode === 'reduced') {
    warnings.push({
      en: 'Reduced Motion performance mode is active: canvas ambient layers and continuous animations are suppressed for accessibility.',
      ar: 'وضع الأداء (تقليل الحركة) نشط: يتم إيقاف طبقات الخلفية والحركة المستمرة حفاظاً على إمكانية الوصول.',
    });
  }
  if (perfMode === 'efficient' && (effects.includes('liquid_cursor_trail') || effects.includes('interactive_particles'))) {
    warnings.push({
      en: 'Liquid Cursor Trail and Interactive Particles are throttled while Performance Mode is set to Efficient.',
      ar: 'يتم تقليص أثر المؤشر السائل والجسيمات التفاعلية تلقائياً أثناء تفعيل الوضع الموفر للطاقة.',
    });
  }
  if (disableCursorInteractions && (effects.includes('cursor_spotlight') || effects.includes('card_tilt') || effects.includes('liquid_cursor_trail'))) {
    warnings.push({
      en: 'Pointer-reactive effects are selected, but "Disable Cursor Interactions" is toggled ON in Performance controls.',
      ar: 'تم اختيار تأثيرات تفاعل المؤشر بينما خيار "تعطيل تفاعل المؤشر" مفعّل في إعدادات الأداء.',
    });
  }
  if (effects.includes('card_tilt') && effects.includes('hover_lift')) {
    warnings.push({
      en: 'Combining Card Tilt + Hover Lift applies compound transform rules; Card Tilt takes visual priority on pointer hover.',
      ar: 'الجمع بين إمالة البطاقة والرفع عند التحويم يطبّق تحويلات مركبة وتُمنح الأولوية للإمالة.',
    });
  }
  const activeCount = layers.filter((l) => l.enabled).length;
  if (activeCount >= 6) {
    warnings.push({
      en: `${activeCount} animation layers are simultaneously enabled; consider keeping <= 4 active layers for crisp 60fps responsiveness.`,
      ar: `يوجد ${activeCount} طبقات حركة مفعّلة معاً؛ يُفضّل الاكتفاء بـ ٤ طبقات للحفاظ على سلاسة 60fps.`,
    });
  }
  return warnings;
}

export const DEFAULT_ANIMATION_LAYERS: AnimationLayer[] = [
  {
    id: 'layer-ambient-bg',
    name: 'Ambient Environment Engine',
    kind: 'ambient_environment',
    effectKey: 'emerald_atmosphere',
    enabled: true,
    intensity: 65,
    speed: 0.9,
    durationMs: 1200,
    delayMs: 0,
    direction: 'normal',
    opacity: 80,
    density: 50,
    color: '#174D38',
    trigger: 'always',
    loop: true,
    blendMode: 'normal',
  },
  {
    id: 'layer-cursor-spot',
    name: 'Cursor Spotlight Field',
    kind: 'cursor_effect',
    effectKey: 'cursor_spotlight',
    enabled: true,
    intensity: 50,
    speed: 1.0,
    durationMs: 200,
    delayMs: 0,
    direction: 'normal',
    opacity: 65,
    density: 40,
    color: '#C6A96A',
    trigger: 'hover',
    loop: false,
    blendMode: 'screen',
  },
  {
    id: 'layer-card-motion',
    name: 'Card Surface Lift & Border',
    kind: 'card_interaction',
    effectKey: 'hover_lift',
    enabled: true,
    intensity: 55,
    speed: 1.0,
    durationMs: 220,
    delayMs: 0,
    direction: 'normal',
    opacity: 100,
    density: 50,
    color: '#C6A96A',
    trigger: 'hover',
    loop: false,
    blendMode: 'normal',
  },
  {
    id: 'layer-page-trans',
    name: 'Page & Section Transition',
    kind: 'page_transition',
    effectKey: 'cinematic_fade',
    enabled: true,
    intensity: 70,
    speed: 1.0,
    durationMs: 280,
    delayMs: 0,
    direction: 'normal',
    opacity: 100,
    density: 50,
    color: '#174D38',
    trigger: 'entrance',
    loop: false,
    blendMode: 'normal',
  },
];

export const DEFAULT_TIMELINE_TRACKS: MotionTimelineTrackConfig[] = [
  { track: 'entrance', enabled: true, durationMs: 300, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', staggerMs: 45, direction: 'up', trigger: 'entrance', startOpacity: 0, endOpacity: 1, startScale: 0.97, endScale: 1, loop: false },
  { track: 'hover', enabled: true, durationMs: 180, delayMs: 0, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', staggerMs: 0, direction: 'up', trigger: 'hover', startOpacity: 0.96, endOpacity: 1, startScale: 1, endScale: 1.015, loop: false },
  { track: 'focus', enabled: true, durationMs: 160, delayMs: 0, easing: 'ease-out', staggerMs: 0, direction: 'center', trigger: 'focus', startOpacity: 1, endOpacity: 1, startScale: 1, endScale: 1.01, loop: false },
  { track: 'exit', enabled: true, durationMs: 200, delayMs: 0, easing: 'ease-in', staggerMs: 0, direction: 'down', trigger: 'click', startOpacity: 1, endOpacity: 0, startScale: 1, endScale: 0.98, loop: false },
  { track: 'scroll', enabled: true, durationMs: 320, delayMs: 40, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', staggerMs: 50, direction: 'up', trigger: 'entrance', startOpacity: 0.2, endOpacity: 1, startScale: 0.98, endScale: 1, loop: false },
  { track: 'click', enabled: true, durationMs: 140, delayMs: 0, easing: 'ease-out', staggerMs: 0, direction: 'center', trigger: 'click', startOpacity: 1, endOpacity: 1, startScale: 0.98, endScale: 1, loop: false },
  { track: 'loading', enabled: true, durationMs: 900, delayMs: 0, easing: 'ease-in-out', staggerMs: 80, direction: 'right', trigger: 'always', startOpacity: 0.5, endOpacity: 1, startScale: 1, endScale: 1, loop: true },
  { track: 'background', enabled: true, durationMs: 1400, delayMs: 0, easing: 'linear', staggerMs: 0, direction: 'center', trigger: 'always', startOpacity: 0.75, endOpacity: 1, startScale: 1, endScale: 1, loop: true },
  { track: 'page_transition', enabled: true, durationMs: 280, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', staggerMs: 35, direction: 'up', trigger: 'entrance', startOpacity: 0, endOpacity: 1, startScale: 0.99, endScale: 1, loop: false },
];

// ---------------------------------------------------------------------------
// 4. 10 Built-in Creative Workspace Profiles
// ---------------------------------------------------------------------------
function makeProfile(
  id: string,
  name: string,
  description: string,
  themeMode: 'light' | 'dark',
  seedHex: string,
  ambientId: MotionPresetId,
  transitionId: InterfaceTransitionId,
  effects: InteractiveEffectId[],
  options?: {
    navLayout?: 'sidebar' | 'top';
    density?: 'compact' | 'spacious';
    perf?: PerformanceMode;
    radius?: number;
    shadow?: number;
    surfaceOpacity?: number;
    overrideColors?: Partial<FullColorTokens>;
  }
): CreativeWorkspaceProfile {
  const baseColors =
    seedHex === 'DEFAULT_LIGHT'
      ? createDefaultLightColorTokens()
      : seedHex === 'DEFAULT_DARK'
      ? createDefaultDarkColorTokens()
      : generateCohesivePaletteFromAccent(seedHex, themeMode === 'dark');

  return {
    id,
    name,
    description,
    themeMode,
    navLayout: options?.navLayout ?? 'sidebar',
    density: options?.density ?? 'spacious',
    performanceMode: options?.perf ?? 'balanced',
    cornerRadiusPx: options?.radius ?? 16,
    surfaceTransparency: options?.surfaceOpacity ?? 94,
    shadowIntensity: options?.shadow ?? 32,
    typographyScale: 100,
    colors: { ...baseColors, ...(options?.overrideColors || {}) },
    motionExtreme: {
      ambientId,
      transitionId,
      interactiveEffects: effects,
    },
    pageOverrides: {},
    sectionOverrides: {},
    componentOverrides: {},
    isBuiltIn: true,
    updatedAtMs: 0,
  };
}

export const BUILT_IN_CREATIVE_PROFILES_10: CreativeWorkspaceProfile[] = [
  makeProfile(
    'prof-emerald-signature',
    'Emerald Signature',
    'Official Family Apps emerald forest, warm ivory surfaces, and restrained gold highlights.',
    'light',
    'DEFAULT_LIGHT',
    'emerald_atmosphere',
    'cinematic_fade',
    ['cursor_spotlight', 'hover_lift', 'focus_halo'],
    { radius: 16, shadow: 28 }
  ),
  makeProfile(
    'prof-midnight-creator',
    'Midnight Creator',
    'Deep nocturnal emerald command deck tuned for long late-night engineering sessions.',
    'dark',
    'DEFAULT_DARK',
    'deep_space',
    'depth_shift',
    ['interactive_glow', 'cursor_spotlight', 'animated_border'],
    { radius: 16, shadow: 48 }
  ),
  makeProfile(
    'prof-cinematic-universe',
    'Cinematic Universe',
    'Layered depth planes, golden horizon light, and orbital particles.',
    'dark',
    '#155E75',
    'particle_universe',
    'perspective_reveal',
    ['depth_parallax', 'card_tilt', 'highlight_sweep', 'interactive_particles'],
    { perf: 'premium', radius: 18, shadow: 54 }
  ),
  makeProfile(
    'prof-minimal-studio',
    'Minimal Studio',
    'Crisp hairline architectural workspace with zero distractions and instant response.',
    'light',
    '#334155',
    'minimal_ambient',
    'focus_transition',
    ['focus_halo'],
    { density: 'compact', perf: 'efficient', radius: 10, shadow: 8, surfaceOpacity: 100 }
  ),
  makeProfile(
    'prof-warm-ivory',
    'Warm Ivory',
    'Sunlit editorial paper canvas with forest canopy rays and gentle amber tones.',
    'light',
    '#9A6B2F',
    'forest_light',
    'soft_expansion',
    ['soft_reflection', 'hover_lift', 'focus_halo'],
    { radius: 20, shadow: 24 }
  ),
  makeProfile(
    'prof-neon-laboratory',
    'Neon Laboratory',
    'High-clarity cyan-emerald neural grid built for creative prototyping.',
    'dark',
    '#0D9488',
    'neural_network',
    'layered_entrance',
    ['animated_border', 'ripple', 'interactive_glow', 'liquid_cursor_trail'],
    { perf: 'premium', radius: 14, shadow: 42 }
  ),
  makeProfile(
    'prof-deep-focus',
    'Deep Focus',
    'Quiet slate-emerald sanctuary suppressing visual clutter for concentrated coding.',
    'dark',
    '#1F2937',
    'atmospheric_fog',
    'cinematic_fade',
    ['focus_halo'],
    { density: 'compact', perf: 'efficient', radius: 12, shadow: 16 }
  ),
  makeProfile(
    'prof-creative-flow',
    'Creative Flow',
    'Fluid aurora ribbons and liquid glass specular highlights for visual iteration.',
    'light',
    '#0F766E',
    'aurora_flow',
    'morph_transition',
    ['cursor_spotlight', 'magnetic_hover', 'highlight_sweep'],
    { perf: 'premium', radius: 20, shadow: 36 }
  ),
  makeProfile(
    'prof-executive-workspace',
    'Executive Workspace',
    'Boardroom-grade top-dock navy and gold layout built for content & metrics review.',
    'light',
    '#1E3A5F',
    'spatial_grid',
    'smooth_slide',
    ['hover_lift', 'focus_halo'],
    { navLayout: 'top', radius: 12, shadow: 22 }
  ),
  makeProfile(
    'prof-personal-masterpiece',
    'Personal Masterpiece',
    'Bespoke obsidian-and-amber atelier uniting silk ribbons, glass luster, and full tactile depth.',
    'dark',
    '#174D38',
    'flowing_silk',
    'scale_reveal',
    ['cursor_spotlight', 'card_tilt', 'soft_reflection', 'interactive_glow'],
    { perf: 'premium', radius: 18, shadow: 46 }
  ),
];

// ---------------------------------------------------------------------------
// 5. Catalog Metadata for Pages, Sections, Components & 26 Color Tokens
// ---------------------------------------------------------------------------
export const COLOR_TOKEN_CATALOG: Array<{
  key: ColorTokenKey;
  labelEn: string;
  labelAr: string;
  group: 'brand' | 'surfaces' | 'typography' | 'states' | 'semantic';
}> = [
  { key: 'primary', labelEn: 'Primary', labelAr: 'الأساسي', group: 'brand' },
  { key: 'secondary', labelEn: 'Secondary', labelAr: 'الثانوي', group: 'brand' },
  { key: 'tertiary', labelEn: 'Tertiary', labelAr: 'الثالثي', group: 'brand' },
  { key: 'accent', labelEn: 'Accent', labelAr: 'لون التمييز', group: 'brand' },
  { key: 'gradientStart', labelEn: 'Gradient Start', labelAr: 'بداية التدرج', group: 'brand' },
  { key: 'gradientEnd', labelEn: 'Gradient End', labelAr: 'نهاية التدرج', group: 'brand' },
  { key: 'background', labelEn: 'Background Canvas', labelAr: 'الخلفية الرئيسية', group: 'surfaces' },
  { key: 'surface', labelEn: 'Surface', labelAr: 'السطح الأساسي', group: 'surfaces' },
  { key: 'surfaceElevated', labelEn: 'Elevated Surface', labelAr: 'السطح المرتفع', group: 'surfaces' },
  { key: 'card', labelEn: 'Card Surface', labelAr: 'خلفية البطاقات', group: 'surfaces' },
  { key: 'sidebar', labelEn: 'Sidebar', labelAr: 'الشريط الجانبي', group: 'surfaces' },
  { key: 'navigation', labelEn: 'Top Navigation', labelAr: 'الشريط العلوي', group: 'surfaces' },
  { key: 'border', labelEn: 'Border Line', labelAr: 'لون الحدود', group: 'surfaces' },
  { key: 'text', labelEn: 'Primary Text', labelAr: 'النص الأساسي', group: 'typography' },
  { key: 'textSecondary', labelEn: 'Secondary Text', labelAr: 'النص الفرعي', group: 'typography' },
  { key: 'textMuted', labelEn: 'Muted Text', labelAr: 'النص الهادئ', group: 'typography' },
  { key: 'shadow', labelEn: 'Shadow Tint', labelAr: 'لون الظلال', group: 'states' },
  { key: 'glow', labelEn: 'Glow Highlight', labelAr: 'لون التوهج', group: 'states' },
  { key: 'focus', labelEn: 'Focus Ring', labelAr: 'هالة التركيز', group: 'states' },
  { key: 'selection', labelEn: 'Text Selection', labelAr: 'تحديد النص', group: 'states' },
  { key: 'hover', labelEn: 'Hover Surface', labelAr: 'خلفية التحويم', group: 'states' },
  { key: 'active', labelEn: 'Active State', labelAr: 'الحالة النشطة', group: 'states' },
  { key: 'success', labelEn: 'Success', labelAr: 'النجاح', group: 'semantic' },
  { key: 'warning', labelEn: 'Warning', labelAr: 'التنبيه', group: 'semantic' },
  { key: 'error', labelEn: 'Error', labelAr: 'الخطأ', group: 'semantic' },
  { key: 'info', labelEn: 'Information', labelAr: 'المعلومة', group: 'semantic' },
];

export const STUDIO_PAGE_CATALOG: Array<{
  id: DashboardPageId;
  nameEn: string;
  nameAr: string;
}> = [
  { id: 'home', nameEn: 'Command Home', nameAr: 'مركز القيادة' },
  { id: 'visual_studio', nameEn: 'Visual Studio', nameAr: 'الاستوديو البصري' },
  { id: 'color_lab', nameEn: 'Color Lab Pro', nameAr: 'مختبر الألوان' },
  { id: 'motion', nameEn: 'Motion Studio Extreme', nameAr: 'مختبر الحركة' },
  { id: 'appearance', nameEn: 'Appearance & Layout', nameAr: 'المظهر والتخطيط' },
  { id: 'profiles_hub', nameEn: 'Profiles & Experiments', nameAr: 'الملفات والتجارب' },
  { id: 'catalog', nameEn: 'Applications Directory', nameAr: 'إدارة التطبيقات' },
  { id: 'blob', nameEn: 'Blob Storage', nameAr: 'مستودع الملفات' },
  { id: 'cms', nameEn: 'CMS & Reviews', nameAr: 'المحتوى والتقييمات' },
  { id: 'promotions', nameEn: 'Ads & Updates Board', nameAr: 'الإعلانات والتحديثات' },
  { id: 'inquiries', nameEn: 'Inquiries Inbox', nameAr: 'صندوق الرسائل' },
  { id: 'analytics', nameEn: 'Live Analytics', nameAr: 'الإحصائيات الحية' },
  { id: 'notes', nameEn: 'Developer Notes', nameAr: 'ملاحظات المطور' },
  { id: 'activity', nameEn: 'Activity Timeline', nameAr: 'سجل النشاط' },
  { id: 'toolbox', nameEn: 'Developer Toolbox', nameAr: 'صندوق الأدوات' },
  { id: 'settings', nameEn: 'Portal & Settings', nameAr: 'الإعدادات والبوابة' },
];

export const STUDIO_SECTION_CATALOG: Array<{
  id: DashboardSectionId;
  pageId: DashboardPageId;
  nameEn: string;
  nameAr: string;
}> = [
  { id: 'welcome_banner', pageId: 'home', nameEn: 'Welcome Banner & Identity', nameAr: 'لوحة الترحيب والهوية' },
  { id: 'continue_work', pageId: 'home', nameEn: 'Continue Recent Work', nameAr: 'استئناف آخر عمل' },
  { id: 'quick_actions', pageId: 'home', nameEn: 'Pinned Quick Actions', nameAr: 'الأدوات المثبتة' },
  { id: 'ecosystem_overview', pageId: 'home', nameEn: 'Ecosystem Snapshot', nameAr: 'نظرة المنظومة' },
  { id: 'personal_notes', pageId: 'home', nameEn: 'Pinned Notes Widget', nameAr: 'ويدجت الملاحظات المثبتة' },
  { id: 'recent_activity', pageId: 'home', nameEn: 'Recent Activity Widget', nameAr: 'ويدجت النشاط الأخير' },
  { id: 'workspace_status', pageId: 'home', nameEn: 'Workspace Runtime Card', nameAr: 'بطاقة بيئة التشغيل' },
  { id: 'catalog_header', pageId: 'catalog', nameEn: 'Catalog Control Header', nameAr: 'رأس إدارة التطبيقات' },
  { id: 'catalog_grid', pageId: 'catalog', nameEn: 'Applications Grid', nameAr: 'شبكة التطبيقات' },
  { id: 'analytics_kpis', pageId: 'analytics', nameEn: 'Analytics KPI Strip', nameAr: 'شريط مؤشرات الزيارات' },
  { id: 'analytics_charts', pageId: 'analytics', nameEn: 'Analytics Charts Panel', nameAr: 'لوحة الرسوم البيانية' },
  { id: 'cms_articles', pageId: 'cms', nameEn: 'CMS Publisher Workspace', nameAr: 'مساحة نشر المقالات' },
  { id: 'inquiries_list', pageId: 'inquiries', nameEn: 'Inquiries Stream', nameAr: 'قائمة استفسارات الزوار' },
  { id: 'settings_publisher', pageId: 'settings', nameEn: 'Global Site Publisher', nameAr: 'ناشر الإعدادات العامة' },
];

export const STUDIO_COMPONENT_CATALOG: Array<{
  id: DashboardComponentId;
  nameEn: string;
  nameAr: string;
}> = [
  { id: 'button', nameEn: 'Buttons', nameAr: 'الأزرار' },
  { id: 'card', nameEn: 'Cards', nameAr: 'البطاقات' },
  { id: 'input', nameEn: 'Text Inputs', nameAr: 'حقول الإدخال' },
  { id: 'dropdown', nameEn: 'Dropdown Selects', nameAr: 'القوائم المنسدلة' },
  { id: 'table', nameEn: 'Data Tables', nameAr: 'الجداول' },
  { id: 'badge', nameEn: 'Status Badges', nameAr: 'الشارات' },
  { id: 'nav_item', nameEn: 'Navigation Items', nameAr: 'عناصر التنقل' },
  { id: 'stat_panel', nameEn: 'Statistics Panels', nameAr: 'لوحات الأرقام' },
  { id: 'modal', nameEn: 'Modals & Dialogs', nameAr: 'النوافذ المنبثقة' },
  { id: 'tooltip', nameEn: 'Tooltips', nameAr: 'تلميحات الأدوات' },
  { id: 'progress', nameEn: 'Progress Bars', nameAr: 'مؤشرات التقدم' },
  { id: 'product_tile', nameEn: 'Product Tiles', nameAr: 'بلاطات التطبيقات' },
  { id: 'media_container', nameEn: 'Media Containers', nameAr: 'حاويات الوسائط' },
];

export const WELCOME_STYLE_PRESETS: Record<
  WelcomeStyleTone,
  {
    labelEn: string;
    labelAr: string;
    sampleEn: (name: string) => string;
    sampleAr: (name: string) => string;
  }
> = {
  elegant: {
    labelEn: 'Elegant',
    labelAr: 'أنيق وراقي',
    sampleEn: (n) => `Welcome back, ${n} — your Family Apps atelier is poised and ready.`,
    sampleAr: (n) => `أهلاً بك يا ${n} — مقر Family Apps جاهز بأناقة وهدوء.`,
  },
  cinematic: {
    labelEn: 'Cinematic',
    labelAr: 'سينمائي',
    sampleEn: (n) => `Command deck illuminated, ${n} — every ecosystem world awaits your next cut.`,
    sampleAr: (n) => `أضواء القيادة مهيّأة يا ${n} — عوالم المنظومة تنتظر بصمتك الجديدة.`,
  },
  technical: {
    labelEn: 'Technical',
    labelAr: 'تقني دقيق',
    sampleEn: (n) => `Session active for ${n} — Firestore, CMS, and Build Config synchronized.`,
    sampleAr: (n) => `الجلسة مهيّأة يا ${n} — قاعدة البيانات والمحتوى وبنية الإعدادات متزامنة.`,
  },
  minimal: {
    labelEn: 'Minimal',
    labelAr: 'مختصر وهادئ',
    sampleEn: (n) => `Hello, ${n}. Workspace ready.`,
    sampleAr: (n) => `مرحباً ${n}. مساحة العمل جاهزة.`,
  },
  playful: {
    labelEn: 'Playful',
    labelAr: 'ودود ومرن',
    sampleEn: (n) => `Hey ${n}! Coffee hot, ideas fresh — let’s craft something memorable today.`,
    sampleAr: (n) => `حياك يا ${n}! أفكار متجددة ولمسة إبداعية خفيفة بانتظارك اليوم.`,
  },
  motivational: {
    labelEn: 'Motivational',
    labelAr: 'ملهم ومُحفّز',
    sampleEn: (n) => `Step by step, ${n} — consistent craft turns standalone apps into a lasting universe.`,
    sampleAr: (n) => `خطوة متقنة تلو الأخرى يا ${n} — الاستمرار الهادئ يصنع منظومة تبقى طويلاً.`,
  },
};

export const DEFAULT_PERSONALIZATION_STATE: ExtendedPersonalizationState = {
  welcomeStyle: 'elegant',
  welcomeEntrance: 'cinematic_fade',
  welcomeDurationSec: 0,
  customGreetingMessages: [],
  randomizeCustomGreetings: false,
  workspaceName: 'Family Apps · Command Center',
  workspaceIcon: 'geometric',
  personalSignature: 'Crafted by Mohammed Elsir · Family Apps Ecosystem',
  personalAccentHex: '#C6A96A',
  zenModeEnabled: false,
  pauseWhenTabInactive: true,
  disableCursorInteractions: false,
};

export const BUILT_IN_SAVED_PALETTES: SavedColorPalette[] = [
  {
    id: 'pal-fa-light',
    name: 'Family Apps · Warm Ivory & Emerald',
    isDark: false,
    tokens: createDefaultLightColorTokens(),
    isBuiltIn: true,
    createdAtMs: 0,
  },
  {
    id: 'pal-fa-dark',
    name: 'Family Apps · Deep Emerald Night',
    isDark: true,
    tokens: createDefaultDarkColorTokens(),
    isBuiltIn: true,
    createdAtMs: 0,
  },
];

export function createDefaultCreativeStudio(ownerId: string): CreativeStudioDocument {
  return {
    id: ownerId,
    ownerId,
    colorLab: {
      tokens: createDefaultLightColorTokens(),
      recentColors: ['#174D38', '#C6A96A', '#F7F3E9', '#10382A'],
      favoriteColors: ['#174D38', '#C6A96A'],
      customSwatches: ['#174D38', '#C6A96A', '#0F766E', '#1E3A5F', '#8C6D2E'],
      savedPalettes: [...BUILT_IN_SAVED_PALETTES],
    },
    motionExtreme: {
      ambientId: 'emerald_atmosphere',
      transitionId: 'cinematic_fade',
      interactiveEffects: ['cursor_spotlight', 'hover_lift', 'focus_halo'],
      layers: DEFAULT_ANIMATION_LAYERS.map((l) => ({ ...l })),
      timelineTracks: DEFAULT_TIMELINE_TRACKS.map((t) => ({ ...t })),
      timelineEditorMode: 'simple',
      savedCompositions: [],
    },
    pageOverrides: {},
    sectionOverrides: {},
    componentOverrides: {},
    profiles: BUILT_IN_CREATIVE_PROFILES_10.map((p) => ({
      ...p,
      colors: { ...p.colors },
      motionExtreme: {
        ...p.motionExtreme,
        interactiveEffects: [...p.motionExtreme.interactiveEffects],
      },
    })),
    favorites: [],
    experiments: [],
    historyCheckpoints: [],
    personalization: { ...DEFAULT_PERSONALIZATION_STATE },
    updatedAtMs: Date.now(),
  };
}
