import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Database,
  Gamepad2,
  Globe,
  Layers,
  Lock,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import type { ArcadeTab } from './PlayArcade';

interface EcosystemFeaturesGridProps {
  lang: Language;
  onOpenDownload?: () => void;
  onOpenUniverse?: () => void;
  onOpenTheater?: () => void;
  onOpenGames?: (tab?: ArcadeTab) => void;
  onOpenPrivacy?: () => void;
  onOpenAbout?: () => void;
  onOpenSpotlight?: () => void;
}

export const EcosystemFeaturesGrid: React.FC<EcosystemFeaturesGridProps> = ({
  lang,
  onOpenDownload,
  onOpenUniverse,
  onOpenTheater,
  onOpenGames,
  onOpenPrivacy,
  onOpenAbout,
  onOpenSpotlight,
}) => {
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<'all' | 'security' | 'performance' | 'ecosystem' | 'interactive'>('all');

  const features = [
    {
      id: 'download-security',
      index: '01',
      category: 'security',
      icon: Lock,
      titleAr: 'بوابة التحقق الأمني (45 ثانية)',
      titleDescAr: 'منع التنزيلات العشوائية تماماً عبر مؤقت 45 ثانية متدرج المراحل مع فحص العزل الرقمي وبصمة SHA-256.',
      titleEn: '45-Second Security Download Gate',
      titleDescEn: 'Strict anti-bypass verification flow with staged sandbox auditing, SHA-256 hash display, and animated unlock.',
      metaAr: 'أمان عالي · حماية التنزيل',
      metaEn: 'High Security · Verified Gate',
      actionLabelAr: 'تجربة بوابة التنزيل',
      actionLabelEn: 'Open Download Gate',
      onClick: onOpenDownload,
    },
    {
      id: 'universe-exploration',
      index: '02',
      category: 'ecosystem',
      icon: Sparkles,
      titleAr: 'كون Family Apps التفاعلي',
      titleDescAr: 'بيئة بصرية حية تستكشف فيها كل تطبيق كعالم رقمي مستقل مترابط ضمن خريطة منظومة متكاملة.',
      titleEn: 'Living Family Apps Universe',
      titleDescEn: 'Explore every application as an interconnected digital world on a calm interactive spatial canvas.',
      metaAr: 'تجربة بصرية · خريطة الكون',
      metaEn: 'Spatial Canvas · Universe',
      actionLabelAr: 'دخول الكون التفاعلي',
      actionLabelEn: 'Enter Universe',
      onClick: onOpenUniverse,
    },
    {
      id: 'command-spotlight',
      index: '03',
      category: 'interactive',
      icon: Search,
      titleAr: 'البحث والأوامر السريعة (Ctrl + K)',
      titleDescAr: 'انتقال فوري باللوحة أو النقر لأي تطبيق أو لعبة أو صفحة قانونية أو تبديل السمة واللغة خلال أجزاء من الثانية.',
      titleEn: 'Instant Command Spotlight (Ctrl + K)',
      titleDescEn: 'Keyboard-driven quick launcher to jump to any application, mini-game, theater stage, or setting instantly.',
      metaAr: 'تحكم فوري · اختصار ذكي',
      metaEn: 'Quick Launcher · Shortcut',
      actionLabelAr: 'فتح الباحث السريع',
      actionLabelEn: 'Open Spotlight',
      onClick: onOpenSpotlight,
    },
    {
      id: 'arcade-pavilion',
      index: '04',
      category: 'interactive',
      icon: Gamepad2,
      titleAr: 'صالة 8 ألعاب مصغرة مدمجة',
      titleDescAr: 'العب 2048 الذهبي، سرعة البديهة 30ث، إكس أو الذكي، الثعبان، النبض الذهبي، لاقط الشرر، ذاكرة التناغم، وتركيب الشعار.',
      titleEn: '8 Built-In Browser Mini-Games',
      titleDescEn: 'Play 2048 Gold, 30s Reflex Sprint, Smart XO, Snake Arcade, Gold Pulse, Spark Catcher, Memory Matrix, and Emblem.',
      metaAr: '8 ألعاب متكاملة · أرقام قياسية',
      metaEn: '8 Playable Games · Local Ranks',
      actionLabelAr: 'ابدأ اللعب الآن',
      actionLabelEn: 'Play Mini-Games',
      onClick: () => onOpenGames?.('merge2048'),
    },
    {
      id: 'product-theater',
      index: '05',
      category: 'ecosystem',
      icon: Layers,
      titleAr: 'مسرح إطلاق المنتجات السينمائي',
      titleDescAr: 'منصة عرض متخصصة لكل تطبيق تعرض الفكرة والقدرات والمعاينة التفاعلية بتصميم مسرحي هادئ.',
      titleEn: 'Cinematic Product Launch Theater',
      titleDescEn: 'Dedicated presentation stages showcasing each product personality, interactive previews, and architecture.',
      metaAr: 'عرض تفاعلي · مسرح الإطلاق',
      metaEn: 'Showcase Stage · Presentations',
      actionLabelAr: 'تشغيل مسرح الإطلاق',
      actionLabelEn: 'Open Launch Theater',
      onClick: onOpenTheater,
    },
    {
      id: 'privacy-governance',
      index: '06',
      category: 'security',
      icon: ShieldCheck,
      titleAr: 'ميثاق الخصوصية وشروط الاستخدام',
      titleDescAr: 'وثائق رسمية مفصلة تضمن صفر تتبع خفي وتوضح مسؤوليات المنظومة وحقوق المستخدمين بشفافية كاملة.',
      titleEn: 'Privacy Charter & Terms Center',
      titleDescEn: 'Formal, transparent legal documentation detailing zero-telemetry commitments and clean usage terms.',
      metaAr: 'شفافية رسمية · بدون تتبع',
      metaEn: 'Zero Telemetry · Legal Charter',
      actionLabelAr: 'قراءة ميثاق الخصوصية',
      actionLabelEn: 'Read Privacy Charter',
      onClick: onOpenPrivacy,
    },
    {
      id: 'unified-library',
      index: '07',
      category: 'ecosystem',
      icon: Database,
      titleAr: 'سجل موحّد وتحديثات متجددة',
      titleDescAr: 'عرض منظم لكل تطبيق، ومراحل تطويره، وتحديثاته الدورية ضمن مركز رقمي واحد لخدمة الزوار.',
      titleEn: 'Unified Product Registry',
      titleDescEn: 'Clean presentation of every application, its real development stage, and ongoing ecosystem milestones.',
      metaAr: 'تنظيم واضح · متابعة الإصدارات',
      metaEn: 'Structured Catalog · Live Updates',
      actionLabelAr: 'السجل التاريخي للمنظومة',
      actionLabelEn: 'Official Chronicle',
      onClick: onOpenAbout,
    },
    {
      id: 'multi-lang-rtl',
      index: '08',
      category: 'ecosystem',
      icon: Globe,
      titleAr: 'تجربة أصيلة بالعربية والإنجليزية',
      titleDescAr: 'صياغة وتخطيط متوازن يدعم القراءة من اليمين لليسار والعكس بنفس الدقة البصرية والوضوح.',
      titleEn: 'Native Bilingual RTL & LTR Craft',
      titleDescEn: 'Thoughtful Arabic and English typography with mirrored directional layout and balanced proportions.',
      metaAr: 'تصميم ثنائي · عربي / إنجليزي',
      metaEn: 'Bilingual Craft · RTL / LTR',
      actionLabelAr: 'استكشاف قصة التأسيس',
      actionLabelEn: 'Ecosystem Chronicle',
      onClick: onOpenAbout,
    },
    {
      id: 'theme-studio',
      index: '09',
      category: 'performance',
      icon: Palette,
      titleAr: 'وضعان للإضاءة وتجربة بصرية هادئة',
      titleDescAr: 'انتقال مريح للعين بين النهاري العاجي والوضع الليلي الزمردي مع حركات ناعمة متزنة.',
      titleEn: 'Daylight Ivory & Night Sanctuary Modes',
      titleDescEn: 'Comfortable switching between warm daylight ivory and deep emerald night mode with gentle transitions.',
      metaAr: 'راحة بصرية · توازن لوني',
      metaEn: 'Dual Lighting · Calm Contrast',
      actionLabelAr: 'تحدي التركيز السريع',
      actionLabelEn: 'Try Focus Sequence',
      onClick: () => onOpenGames?.('pulse'),
    },
  ];

  const filteredFeatures = features.filter((f) => {
    if (activeTab === 'all') return true;
    return f.category === activeTab;
  });

  return (
    <section
      id="features-grid"
      className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--fa-bg-alt)]/50 border-b border-[var(--fa-border)] text-[var(--fa-text)]"
    >
      <div className="mx-auto max-w-[1200px]">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-14 space-y-4">
          <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
            {isAr ? 'مميزات المنظومة المتكاملة' : 'Ecosystem Capabilities'}
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fa-text)]"
            style={{ textWrap: 'balance' }}
          >
            {isAr
              ? 'قدرات تفاعلية مصممة للوضوح والأمان والتجربة الحية'
              : 'Interactive capabilities crafted for clarity, security, and craft'}
          </h2>
          <p className="text-base text-[var(--fa-muted)] leading-relaxed">
            {isAr
              ? 'كل بطاقة أدناه متصلة مباشرة بمسار حي داخل الموقع — اختر أي ميزة لتجربتها فوراً.'
              : 'Every capability below connects directly to a live experience across the platform—select any card to try it.'}
          </p>

          {/* Interactive Filter Controls */}
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-1.5 mt-4">
            {[
              { id: 'all', labelAr: 'الكل', labelEn: 'All' },
              { id: 'security', labelAr: 'الأمان والحماية', labelEn: 'Security' },
              { id: 'interactive', labelAr: 'الألعاب والتفاعل', labelEn: 'Play & Tools' },
              { id: 'ecosystem', labelAr: 'المنظومة والعرض', labelEn: 'Ecosystem' },
              { id: 'performance', labelAr: 'الأداء والعمارة', labelEn: 'Architecture' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                    : 'text-[var(--fa-text)] opacity-80 hover:opacity-100 hover:bg-[var(--fa-surface)]'
                }`}
              >
                {isAr ? tab.labelAr : tab.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredFeatures.map((feat, index) => {
              const IconComponent = feat.icon;
              return (
                <motion.button
                  key={feat.id}
                  type="button"
                  layout
                  onClick={feat.onClick}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, delay: index * 0.03 }}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="group text-start relative bg-[var(--fa-surface)] border border-[var(--fa-border)] p-7 hover:border-[var(--fa-primary)] transition-colors duration-200 flex flex-col justify-between cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fa-accent)]"
                >
                  <div className="space-y-4 w-full">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono tabular-nums text-xs font-semibold text-[var(--fa-accent)]">
                        {feat.index} · {isAr ? feat.metaAr : feat.metaEn}
                      </span>
                      <div className="w-10 h-10 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-primary)] flex items-center justify-center group-hover:bg-[var(--fa-primary)] group-hover:text-[var(--fa-on-primary)] transition-colors shrink-0">
                        <IconComponent size={18} />
                      </div>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[var(--fa-text)] group-hover:text-[var(--fa-primary)] transition-colors">
                      {isAr ? feat.titleAr : feat.titleEn}
                    </h3>

                    <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
                      {isAr ? feat.titleDescAr : feat.titleDescEn}
                    </p>
                  </div>

                  <div className="pt-5 mt-6 border-t border-[var(--fa-border)] w-full flex items-center justify-between text-xs font-semibold text-[var(--fa-primary)]">
                    <span>{isAr ? feat.actionLabelAr : feat.actionLabelEn}</span>
                    <span className="transition-transform group-hover:translate-x-0.5">
                      {isAr ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
