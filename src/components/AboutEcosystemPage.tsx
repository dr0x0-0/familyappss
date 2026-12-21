import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Calendar,
  Feather,
  Layers,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import type { MotionConfig } from '../types/studio';
import { GeometricLogo } from './GeometricLogo';
import { KineticBlock } from './KineticBlock';
import {
  CHAPTER_1,
  CHAPTER_2,
  CHAPTER_3,
  CHAPTER_4,
  CHAPTER_5,
  CHAPTER_6,
  CHAPTER_7,
  CHAPTER_8,
  CHRONICLE_CONCLUSION,
  CHRONICLE_HERO,
  DEVELOPER_LETTER,
  FUTURE_VISION,
  INTRO_STATEMENT,
  OFFICIAL_TIMELINE,
  type LocalizedText,
  type ProjectChronicleItem,
} from '../data/aboutChronicle';

interface AboutEcosystemPageProps {
  lang: Language;
  motionConfig: MotionConfig;
  reducedMotion: boolean;
  onBackToHome: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

type ProjectFilterKey = 'all' | ProjectChronicleItem['category'];

const PROJECT_THEME_MAP: Record<
  ProjectChronicleItem['paletteKey'],
  {
    surface: string;
    border: string;
    accentText: string;
    badgeBg: string;
    ruleColor: string;
  }
> = {
  wird: {
    surface: 'bg-[#ECF5EE] dark:bg-[#0F241B]',
    border: 'border-[#1E7453]/25 dark:border-[#34D399]/25',
    accentText: 'text-[#14583D] dark:text-[#6EE7B7]',
    badgeBg: 'bg-[#174D38]/10 dark:bg-[#34D399]/15',
    ruleColor: '#1E7453',
  },
  letters: {
    surface: 'bg-[#FCF3E7] dark:bg-[#231910]',
    border: 'border-[#B45309]/22 dark:border-[#F59E0B]/25',
    accentText: 'text-[#9A3412] dark:text-[#FBBF24]',
    badgeBg: 'bg-[#B45309]/10 dark:bg-[#F59E0B]/15',
    ruleColor: '#C2591B',
  },
  tabeeri: {
    surface: 'bg-[#EAF6F5] dark:bg-[#0F2323]',
    border: 'border-[#0F766E]/22 dark:border-[#2DD4BF]/25',
    accentText: 'text-[#0F5E57] dark:text-[#5EEAD4]',
    badgeBg: 'bg-[#0F766E]/10 dark:bg-[#2DD4BF]/15',
    ruleColor: '#0F766E',
  },
  family: {
    surface:
      'bg-gradient-to-br from-[#EAF3EC] via-[#F7F1E3] to-[#EFE5CE] dark:from-[#10261B] dark:via-[#16221A] dark:to-[#1E2318]',
    border: 'border-[#174D38]/28 dark:border-[#C6A96A]/30',
    accentText: 'text-[#154B37] dark:text-[#E5C88B]',
    badgeBg: 'bg-[#174D38]/12 dark:bg-[#C6A96A]/18',
    ruleColor: '#174D38',
  },
  mystories: {
    surface: 'bg-[#EDF7F3] dark:bg-[#10221C]',
    border: 'border-[#059669]/22 dark:border-[#34D399]/25',
    accentText: 'text-[#065F46] dark:text-[#6EE7B7]',
    badgeBg: 'bg-[#059669]/10 dark:bg-[#34D399]/15',
    ruleColor: '#059669',
  },
  flash: {
    surface: 'bg-[#EAF2FF] dark:bg-[#0C1D38]',
    border: 'border-[#1D4ED8]/28 dark:border-[#60A5FA]/30',
    accentText: 'text-[#1E40AF] dark:text-[#93C5FD]',
    badgeBg: 'bg-[#1D4ED8]/12 dark:bg-[#60A5FA]/18',
    ruleColor: '#2563EB',
  },
  motivation: {
    surface: 'bg-[#FEF6E4] dark:bg-[#241C0F]',
    border: 'border-[#A16207]/24 dark:border-[#FBBF24]/25',
    accentText: 'text-[#854D0E] dark:text-[#FCD34D]',
    badgeBg: 'bg-[#A16207]/10 dark:bg-[#FBBF24]/15',
    ruleColor: '#B45309',
  },
  darna: {
    surface: 'bg-[#EEF2FB] dark:bg-[#121A2E]',
    border: 'border-[#3730A3]/22 dark:border-[#818CF8]/25',
    accentText: 'text-[#312E81] dark:text-[#A5B4FC]',
    badgeBg: 'bg-[#3730A3]/10 dark:bg-[#818CF8]/15',
    ruleColor: '#4338CA',
  },
  calculator: {
    surface: 'bg-[#F2F1EC] dark:bg-[#1A1D19]',
    border: 'border-[#44403C]/22 dark:border-[#A8A29E]/25',
    accentText: 'text-[#292524] dark:text-[#D6D3D1]',
    badgeBg: 'bg-[#44403C]/10 dark:bg-[#A8A29E]/15',
    ruleColor: '#57534E',
  },
};

const TRACK_ACCENTS = [
  'bg-[#ECF5EE] dark:bg-[#0F241B] border-[#1E7453]/25 dark:border-[#34D399]/25 text-[#14583D] dark:text-[#6EE7B7]',
  'bg-[#FEF6E4] dark:bg-[#241C0F] border-[#B45309]/25 dark:border-[#FBBF24]/25 text-[#92400E] dark:text-[#FCD34D]',
  'bg-[#EAF2FF] dark:bg-[#0C1D38] border-[#1D4ED8]/25 dark:border-[#60A5FA]/25 text-[#1E40AF] dark:text-[#93C5FD]',
  'bg-[#EAF6F5] dark:bg-[#0F2323] border-[#0F766E]/25 dark:border-[#2DD4BF]/25 text-[#0F5E57] dark:text-[#5EEAD4]',
  'bg-[#F5EEF8] dark:bg-[#1E1426] border-[#6D28D9]/22 dark:border-[#C084FC]/25 text-[#5B21B6] dark:text-[#D8B4FE]',
];

function renderProjectVisualHeader(item: ProjectChronicleItem, accentText: string) {
  switch (item.paletteKey) {
    case 'wird':
      return (
        <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
          <span className="w-5 h-5 rounded-full bg-[#174D38] border border-white/60 shadow-xs" title="الزمرد" />
          <span className="w-5 h-5 rounded-full bg-[#C6A96A] border border-white/60 shadow-xs" title="الذهبي" />
          <span className="w-5 h-5 rounded-full bg-[#F7F3E9] border border-[#174D38]/25 shadow-xs" title="العاجي" />
        </div>
      );
    case 'letters':
      return (
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums shrink-0" aria-hidden="true">
          <span className="px-2 py-1 rounded bg-[#9A3412]/12 text-[#9A3412] dark:text-[#FBBF24]">10</span>
          <span className="px-2 py-1 rounded bg-[#B45309]/12 text-[#B45309] dark:text-[#FCD34D]">5</span>
          <span className="px-2 py-1 rounded bg-[#D97706]/12 text-[#92400E] dark:text-[#FDE68A]">3</span>
        </div>
      );
    case 'flash':
      return (
        <svg viewBox="0 0 64 28" className="w-16 h-7 shrink-0" aria-hidden="true">
          <rect x="2" y="8" width="60" height="12" rx="6" fill="currentColor" className="text-[#1D4ED8]/15 dark:text-[#60A5FA]/20" />
          <rect x="2" y="8" width="38" height="12" rx="6" fill="currentColor" className="text-[#2563EB] dark:text-[#60A5FA]" />
          <circle cx="48" cy="14" r="3" fill="currentColor" className="text-[#38BDF8]" />
        </svg>
      );
    case 'family':
      return (
        <svg viewBox="0 0 48 48" className={`w-10 h-10 shrink-0 ${accentText}`} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <rect x="28" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <rect x="4" y="28" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="36" cy="36" r="7" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );
    default:
      return (
        <span className={`font-mono text-2xl font-bold tabular-nums opacity-45 shrink-0 ${accentText}`} aria-hidden="true">
          0{item.number}
        </span>
      );
  }
}

export const AboutEcosystemPage: React.FC<AboutEcosystemPageProps> = ({
  lang,
  motionConfig,
  reducedMotion,
  onBackToHome,
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const isAr = lang === 'ar';
  const [activeFilter, setActiveFilter] = useState<ProjectFilterKey>('all');
  const [activeSectionId, setActiveSectionId] = useState<string>('developer-letter');
  const [selectedVisionIdx, setSelectedVisionIdx] = useState<number>(0);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const t = (text: LocalizedText) => (isAr ? text.ar : text.en);

  const chapterLinks = useMemo(
    () => [
      { id: 'developer-letter', label: isAr ? 'رسالة المطور' : 'Developer Letter' },
      { id: 'intro-statement', label: isAr ? 'كلمة تعريفية' : 'Introduction' },
      { id: 'chapter-1', label: isAr ? '١. التأسيس' : '01. Founding' },
      { id: 'chapter-2', label: isAr ? '٢. المشاريع (٩)' : '02. Projects (9)' },
      { id: 'chapter-3', label: isAr ? '٣. التوسع' : '03. Expansion' },
      { id: 'chapter-4', label: isAr ? '٤. الموقع' : '04. Digital Hub' },
      { id: 'chapter-5', label: isAr ? '٥. الهوية' : '05. Experience' },
      { id: 'chapter-6', label: isAr ? '٦. المنهج' : '06. Methodology' },
      { id: 'chapter-7', label: isAr ? '٧. الإحصاءات' : '07. Statistics' },
      { id: 'chapter-8', label: isAr ? '٨. مرحلة جديدة' : '08. New Stage' },
      { id: 'official-timeline', label: isAr ? 'الخط الزمني' : 'Timeline' },
      { id: 'future-vision', label: isAr ? 'الرؤية والخاتمة' : 'Vision & Finale' },
    ],
    [isAr]
  );

  const filterButtons: { key: ProjectFilterKey; label: string }[] = [
    { key: 'all', label: isAr ? `الكل (${CHAPTER_2.projects.length})` : `All (${CHAPTER_2.projects.length})` },
    { key: 'daily', label: isAr ? 'التجارب اليومية' : 'Daily & Spiritual' },
    { key: 'games_edu', label: isAr ? 'الألعاب والتعلم' : 'Games & Learning' },
    { key: 'utilities', label: isAr ? 'الأدوات العملية' : 'Practical Utilities' },
    { key: 'ai_family', label: isAr ? 'العائلة والذكاء' : 'Family & AI' },
  ];

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return CHAPTER_2.projects;
    return CHAPTER_2.projects.filter((project) => project.category === activeFilter);
  }, [activeFilter]);

  const jumpToSection = (id: string) => {
    setActiveSectionId(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[var(--fa-bg)] text-[var(--fa-text)] pb-16 transition-colors duration-300 relative"
    >
      {/* Compact Sticky Top Header + Animated Reading Progress Track */}
      <header className="sticky top-0 z-40 border-b border-[var(--fa-border)] bg-[var(--fa-bg)]/95 backdrop-blur-md">
        <motion.div
          aria-hidden="true"
          className="h-[3px] w-full origin-left bg-gradient-to-r from-[#174D38] via-[#C6A96A] to-[#2563EB]"
          style={{ scaleX: reducedMotion ? 1 : smoothProgress }}
        />
        <div className="mx-auto max-w-[1200px] px-4 h-14 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--fa-text)] hover:text-[var(--fa-primary)] dark:hover:text-[var(--fa-accent)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isAr ? <ArrowRight className="w-4 h-4 shrink-0" /> : <ArrowLeft className="w-4 h-4 shrink-0" />}
            <span>{isAr ? 'العودة للرئيسية والكتالوج' : 'Back to Home & Catalog'}</span>
          </button>

          <span className="hidden sm:inline-block font-display text-sm font-bold tracking-wide text-[var(--fa-text)] whitespace-nowrap shrink-0">
            FAMILY APPS
          </span>

          <button
            type="button"
            onClick={() => jumpToSection('official-timeline')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--fa-primary)] dark:text-[var(--fa-accent)] hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'الخط الزمني' : 'Official Timeline'}</span>
          </button>
        </div>
      </header>

      {/* Grand Archival Exhibition Hero */}
      <section className="relative overflow-hidden border-b border-[var(--fa-border)] py-14 sm:py-20 bg-gradient-to-b from-[#FAF6EE] via-[#F7F3E9] to-[#EFE8D7] dark:from-[#0C1914] dark:via-[#0F1F18] dark:to-[#13261E]">
        {!reducedMotion && (
          <div className="absolute inset-0 pointer-events-none opacity-30" aria-hidden="true">
            <motion.div
              animate={{ scale: [1, 1.08, 1], x: [0, 14, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-24 -end-24 w-96 h-96 rounded-full bg-[#C6A96A]/45 blur-3xl"
            />
            <motion.div
              animate={{ scale: [1, 1.12, 1], y: [0, -16, 0] }}
              transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-24 -start-24 w-96 h-96 rounded-full bg-[#1E7453]/35 blur-3xl"
            />
          </div>
        )}

        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-8 space-y-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[var(--fa-muted)]">
                <span className="font-bold text-[var(--fa-primary)] dark:text-[var(--fa-accent)]">
                  {CHRONICLE_HERO.brand}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t(CHRONICLE_HERO.period)}</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight leading-[1.2] text-[var(--fa-text)]"
                style={{ textWrap: 'balance' }}
              >
                {t(CHRONICLE_HERO.mainTitle)}
              </h1>

              <p className="text-xl sm:text-2xl font-medium text-[#174D38] dark:text-[#6EE7B7] leading-snug max-w-2xl">
                {t(CHRONICLE_HERO.subtitle)}
              </p>

              <div className="pt-4 border-t border-[var(--fa-border)] flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                <p className="font-display text-lg font-bold text-[var(--fa-text)]">
                  {CHRONICLE_HERO.sloganAr}
                </p>
                <span className="hidden sm:inline text-[var(--fa-muted)]" aria-hidden="true">
                  /
                </span>
                <p className="text-sm sm:text-base italic text-[var(--fa-muted)]">
                  {CHRONICLE_HERO.sloganEn}
                </p>
              </div>
            </motion.div>

            <div className="lg:col-span-4 flex justify-center">
              <KineticBlock
                motionConfig={motionConfig}
                reducedMotion={reducedMotion}
                replaySeed={0}
                enableTilt
                className="p-8 rounded-3xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] shadow-xl flex flex-col items-center text-center space-y-4 w-full max-w-xs"
              >
                <GeometricLogo size={86} animateLogo />
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--fa-text)]">Mohammed Elsir</h2>
                  <p className="text-xs font-semibold text-[#174D38] dark:text-[#6EE7B7] mt-1">
                    {t(DEVELOPER_LETTER.role)}
                  </p>
                </div>
                <div className="pt-3 border-t border-[var(--fa-border)] w-full text-xs font-mono tabular-nums text-[var(--fa-muted)]">
                  {t(CHRONICLE_HERO.period)}
                </div>
              </KineticBlock>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Architectural Chapter Jump Rail */}
      <nav
        aria-label={isAr ? 'فهرس فصول السجل التاريخي' : 'Chronicle chapters index'}
        className="border-b border-[var(--fa-border)] bg-[var(--fa-surface)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-3 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {chapterLinks.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#174D38] text-[#F7F3E9] dark:bg-[#C6A96A] dark:text-[#0B1612]'
                    : 'text-[var(--fa-muted)] hover:text-[var(--fa-text)] hover:bg-[var(--fa-bg)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 1. Refined Developer Letter Near Top */}
      <section
        id="developer-letter"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-14 sm:py-18 bg-[#FBF6EA] dark:bg-[#101F18]"
      >
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#9A6B16] dark:text-[#E5C88B]">
                {t(DEVELOPER_LETTER.kicker)}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fa-text)]">
                {t(DEVELOPER_LETTER.title)}
              </h2>
            </div>
            <Feather className="w-6 h-6 text-[#C6A96A]" aria-hidden="true" />
          </div>

          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-6 sm:p-10 space-y-5 text-base sm:text-lg leading-relaxed text-[var(--fa-text)] shadow-sm"
          >
            {DEVELOPER_LETTER.paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'text-[var(--fa-text)] font-medium first-letter:text-3xl first-letter:font-bold first-letter:text-[#174D38] dark:first-letter:text-[#C6A96A]'
                    : 'text-[var(--fa-muted)]'
                }
              >
                {t(para)}
              </p>
            ))}

            <div className="pt-5 border-t border-[var(--fa-border)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display text-xl font-bold text-[#174D38] dark:text-[#C6A96A]">
                  {DEVELOPER_LETTER.author}
                </p>
                <p className="text-xs text-[var(--fa-muted)]">{t(DEVELOPER_LETTER.role)}</p>
              </div>
              <span className="text-xs font-mono text-[var(--fa-muted)] tabular-nums">
                {isAr ? 'يناير 2026' : 'January 2026'}
              </span>
            </div>
          </motion.article>
        </div>
      </section>

      {/* 2. Verbatim Introductory Statement (كلمة تعريفية) */}
      <section
        id="intro-statement"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[var(--fa-surface)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42 }}
            className="lg:col-span-5 rounded-3xl bg-[#144532] text-[#FBF7EE] p-8 sm:p-10 flex flex-col justify-between space-y-8 shadow-md"
          >
            <div className="space-y-3">
              <BookOpen className="w-7 h-7 text-[#E5C88B]" aria-hidden="true" />
              <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                {t(INTRO_STATEMENT.title)}
              </h2>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/15">
              <p className="text-lg sm:text-xl font-medium leading-relaxed text-[#F7F3E9]">
                {CHRONICLE_HERO.sloganAr}
              </p>
              <p className="text-sm italic text-[#C6A96A]">{CHRONICLE_HERO.sloganEn}</p>
            </div>
          </motion.div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-5 max-w-2xl">
            {INTRO_STATEMENT.paragraphs.map((para, idx) => (
              <motion.p
                key={idx}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="text-base sm:text-lg leading-relaxed text-[var(--fa-text)]"
              >
                {t(para)}
              </motion.p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Chapter 1: مرحله التأسيس (Botanical Sage Harmony) */}
      <section
        id="chapter-1"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[#EAF2EC] dark:bg-[#0D1E17]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#174D38] dark:text-[#6EE7B7]">
              {t(CHAPTER_1.chapterLabel)} · {t(CHAPTER_1.subtitle)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
              {t(CHAPTER_1.title)}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              {CHAPTER_1.introParagraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[var(--fa-text)]">
                  {t(para)}
                </p>
              ))}
              <div className="pt-4 space-y-4 border-t border-[var(--fa-border)]">
                {CHAPTER_1.closingParagraphs.map((para, idx) => (
                  <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                    {t(para)}
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="text-base font-bold text-[var(--fa-text)]">{t(CHAPTER_1.principlesLead)}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CHAPTER_1.principles.map((principle, idx) => (
                  <KineticBlock
                    key={idx}
                    motionConfig={motionConfig}
                    reducedMotion={reducedMotion}
                    index={idx}
                    enableTilt
                    className="rounded-2xl border border-[#174D38]/15 dark:border-[#6EE7B7]/20 bg-[var(--fa-surface)] p-5 space-y-2 shadow-xs"
                  >
                    <span className="block font-mono text-xs font-bold tabular-nums text-[#174D38] dark:text-[#C6A96A]">
                      0{idx + 1}
                    </span>
                    <p className="text-sm sm:text-base font-medium leading-relaxed text-[var(--fa-text)]">
                      {t(principle)}
                    </p>
                  </KineticBlock>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Chapter 2: بناء الهوية وتعدد المشاريع — All 9 Projects with Distinct Custom Visual Palettes */}
      <section
        id="chapter-2"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-24 bg-[var(--fa-bg)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold text-[#9A6B16] dark:text-[#E5C88B]">
                {t(CHAPTER_2.chapterLabel)} · {t(CHAPTER_2.subtitle)}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
                {t(CHAPTER_2.title)}
              </h2>
              <div className="pt-2 space-y-3">
                {CHAPTER_2.introParagraphs.map((para, idx) => (
                  <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                    {t(para)}
                  </p>
                ))}
              </div>
            </div>

            {/* Interactive Category Filter Bar */}
            <div
              role="group"
              aria-label={isAr ? 'تصفية المشاريع' : 'Filter projects'}
              className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[var(--fa-surface)] border border-[var(--fa-border)] shrink-0"
            >
              {filterButtons.map((btn) => {
                const selected = activeFilter === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setActiveFilter(btn.key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[#174D38] text-[#F7F3E9] dark:bg-[#C6A96A] dark:text-[#0B1612]'
                        : 'text-[var(--fa-muted)] hover:text-[var(--fa-text)]'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Curated Colored Showcase Grid of All 9 Verbatim Projects */}
          <motion.div layout className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, idx) => {
                const theme = PROJECT_THEME_MAP[project.paletteKey];
                const isWideLead = project.id === 'wird' || project.id === 'family-app';

                return (
                  <motion.article
                    key={project.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.34, delay: Math.min(idx * 0.04, 0.2) }}
                    className={`rounded-3xl border ${theme.border} ${theme.surface} p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs ${
                      isWideLead && activeFilter === 'all' ? 'lg:col-span-2' : ''
                    }`}
                  >
                    <div className="space-y-5">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
                        <div className="space-y-1">
                          <span className={`text-xs font-bold font-mono tabular-nums ${theme.accentText}`}>
                            {project.number}. {t(project.subtitle)}
                          </span>
                          <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold text-[var(--fa-text)]">
                            {t(project.title)}
                          </h3>
                        </div>
                        {renderProjectVisualHeader(project, theme.accentText)}
                      </div>

                      {/* Verbatim Pre-Bullets Prose */}
                      <div className="space-y-3 text-sm sm:text-base leading-relaxed text-[var(--fa-text)]">
                        {project.paragraphsBeforeBullets.map((para, pIdx) => (
                          <p key={pIdx}>{t(para)}</p>
                        ))}
                      </div>

                      {/* Optional Versions Comparison (WIRD V1 / V2) */}
                      {project.versions && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                          {project.versions.map((ver) => (
                            <div
                              key={ver.name}
                              className={`rounded-2xl p-4 sm:p-5 ${theme.badgeBg} space-y-2`}
                            >
                              <p className={`font-display text-base font-bold ${theme.accentText}`}>
                                {ver.name}:
                              </p>
                              <p className="text-sm leading-relaxed text-[var(--fa-text)]">
                                {t(ver.description)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Optional Development Bullets (Family App 6 bullets) */}
                      {project.bullets && (
                        <div className="space-y-3 pt-1">
                          {project.bulletsHeading && (
                            <p className={`text-sm font-bold ${theme.accentText}`}>
                              {t(project.bulletsHeading)}
                            </p>
                          )}
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {project.bullets.map((bullet, bIdx) => (
                              <li
                                key={bIdx}
                                className={`rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--fa-text)] ${theme.badgeBg} flex items-baseline gap-2.5`}
                              >
                                <span className={`font-mono text-xs font-bold tabular-nums ${theme.accentText}`}>
                                  0{bIdx + 1}
                                </span>
                                <span>{t(bullet)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Verbatim Post-Bullets Closing Reflection */}
                    {project.paragraphsAfterBullets && (
                      <div className="pt-4 border-t border-black/10 dark:border-white/10 space-y-2">
                        {project.paragraphsAfterBullets.map((para, aIdx) => (
                          <p key={aIdx} className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
                            {t(para)}
                          </p>
                        ))}
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 5. Chapter 3: توسيع نطاق الأفكار (Warm Sand Horizon Deck) */}
      <section
        id="chapter-3"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[#F4ECDD] dark:bg-[#171F19]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#9A3412] dark:text-[#FBBF24]">
              {t(CHAPTER_3.chapterLabel)} · {t(CHAPTER_3.subtitle)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
              {t(CHAPTER_3.title)}
            </h2>
            <div className="space-y-3 pt-2">
              {CHAPTER_3.introParagraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[var(--fa-text)]">
                  {t(para)}
                </p>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CHAPTER_3.concepts.map((concept, idx) => {
              const cardTints = [
                'bg-[#FDFBF7] dark:bg-[#14201A] border-[#174D38]/20 dark:border-[#34D399]/25',
                'bg-[#FEF6E8] dark:bg-[#231B11] border-[#B45309]/20 dark:border-[#FBBF24]/25',
                'bg-[#EFF5FC] dark:bg-[#111B2D] border-[#1D4ED8]/20 dark:border-[#60A5FA]/25',
              ];
              return (
                <KineticBlock
                  key={concept.id}
                  motionConfig={motionConfig}
                  reducedMotion={reducedMotion}
                  index={idx}
                  enableTilt
                  className={`rounded-2xl border p-6 sm:p-7 space-y-4 ${cardTints[idx % cardTints.length]}`}
                >
                  <span className="block font-mono text-xs font-bold tabular-nums text-[var(--fa-muted)]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[var(--fa-text)]">
                    {t(concept.title)}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
                    {t(concept.description)}
                  </p>
                </KineticBlock>
              );
            })}
          </div>

          <div className="max-w-3xl space-y-3 pt-4 border-t border-[var(--fa-border)]">
            {CHAPTER_3.closingParagraphs.map((para, idx) => (
              <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                {t(para)}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Chapter 4: تأسيس المركز الرقمي (Royal Emerald Feature Stage) */}
      <section
        id="chapter-4"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-22 bg-[#113B2C] text-[#F7F3E9]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-[#E5C88B]">
              {t(CHAPTER_4.chapterLabel)} · {t(CHAPTER_4.subtitle)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              {t(CHAPTER_4.title)}
            </h2>
            <div className="space-y-4 text-base leading-relaxed text-[#E7ECE8]">
              {CHAPTER_4.introParagraphs.map((para, idx) => (
                <p key={idx}>{t(para)}</p>
              ))}
            </div>
            <p className="pt-4 border-t border-white/15 text-base font-medium leading-relaxed text-[#F6DC97]">
              {t(CHAPTER_4.closingParagraph)}
            </p>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-base font-bold text-[#F6DC97]">{t(CHAPTER_4.visionLead)}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CHAPTER_4.visionBullets.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.32, delay: idx * 0.04 }}
                  className={`rounded-2xl border border-white/15 bg-white/8 p-4 sm:p-5 space-y-1.5 ${
                    idx === CHAPTER_4.visionBullets.length - 1 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <span className="font-mono text-xs font-bold tabular-nums text-[#E5C88B]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-white leading-snug">
                    {t(item)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Chapter 5: تطوير الهوية والتجربة الرقمية (5 Multi-Tinted Editorial Tracks) */}
      <section
        id="chapter-5"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[var(--fa-surface)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#174D38] dark:text-[#6EE7B7]">
              {t(CHAPTER_5.chapterLabel)} · {t(CHAPTER_5.subtitle)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
              {t(CHAPTER_5.title)}
            </h2>
            <div className="space-y-3 pt-2">
              {CHAPTER_5.introParagraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                  {t(para)}
                </p>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-base font-bold text-[var(--fa-text)]">{t(CHAPTER_5.tracksLead)}</p>
            <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
              {CHAPTER_5.tracks.map((track, idx) => (
                <KineticBlock
                  key={idx}
                  motionConfig={motionConfig}
                  reducedMotion={reducedMotion}
                  index={idx}
                  enableTilt
                  className={`rounded-2xl border p-6 space-y-2.5 ${TRACK_ACCENTS[idx % TRACK_ACCENTS.length]} ${
                    idx < 2 ? 'md:col-span-3' : 'md:col-span-2'
                  }`}
                >
                  <p className="text-xs font-bold tracking-wide">
                    {t(track.order)}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[var(--fa-text)]">
                    {t(track.title)}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-text)] opacity-90">
                    {t(track.description)}
                  </p>
                </KineticBlock>
              ))}
            </div>
          </div>

          <p className="max-w-3xl text-base leading-relaxed text-[var(--fa-muted)] pt-2 border-t border-[var(--fa-border)]">
            {t(CHAPTER_5.closingParagraph)}
          </p>
        </div>
      </section>

      {/* 8. Chapter 6: منهج العمل ورؤية التطوير */}
      <section
        id="chapter-6"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[var(--fa-bg)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#9A6B16] dark:text-[#E5C88B]">
              {t(CHAPTER_6.chapterLabel)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
              {t(CHAPTER_6.title)}
            </h2>
            <div className="space-y-3 pt-2">
              {CHAPTER_6.introParagraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                  {t(para)}
                </p>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-base font-bold text-[var(--fa-text)]">{t(CHAPTER_6.principlesLead)}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CHAPTER_6.principles.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.34, delay: idx * 0.05 }}
                  className="rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 space-y-3 hover:border-[var(--fa-primary)] transition-colors"
                >
                  <span className="block font-mono text-xs font-bold tabular-nums text-[#174D38] dark:text-[#C6A96A]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[var(--fa-text)]">
                    {t(item.title)}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
                    {t(item.description)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Chapter 7: الإحصاءات والمحطات التنظيمية (Animated High-Contrast Metric Stage) */}
      <section
        id="chapter-7"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[#EEF5F0] dark:bg-[#0E1E17]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#174D38] dark:text-[#6EE7B7]">
              {t(CHAPTER_7.chapterLabel)}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
              {t(CHAPTER_7.title)}
            </h2>
            <p className="text-base leading-relaxed text-[var(--fa-text)] pt-1">
              {t(CHAPTER_7.introParagraph)}
            </p>
            <p className="text-base font-bold text-[#174D38] dark:text-[#C6A96A]">
              {t(CHAPTER_7.statsLead)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CHAPTER_7.stats.map((stat, idx) => {
              const statColors = [
                'bg-[#174D38] text-[#F7F3E9]',
                'bg-[#9A6B16] text-[#FFFDF8]',
                'bg-[#1E40AF] text-[#F8FAFC]',
              ];
              return (
                <motion.div
                  key={idx}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.38, delay: idx * 0.08 }}
                  className={`rounded-3xl p-8 space-y-3 shadow-sm ${statColors[idx % statColors.length]}`}
                >
                  <p className="font-display text-5xl sm:text-6xl font-bold tabular-nums leading-none">
                    {stat.count}
                  </p>
                  <p className="text-lg font-semibold leading-snug">{t(stat.label)}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="max-w-3xl space-y-3 pt-4 border-t border-[var(--fa-border)]">
            {CHAPTER_7.closingParagraphs.map((para, idx) => (
              <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                {t(para)}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Chapter 8 & Official Historical Timeline */}
      <section
        id="chapter-8"
        className="scroll-mt-20 border-b border-[var(--fa-border)] py-16 sm:py-20 bg-[var(--fa-surface)]"
      >
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Chapter 8 Narrative */}
          <div className="rounded-3xl border border-[var(--fa-border-strong)] bg-[#FAF6EE] dark:bg-[#13221B] p-8 sm:p-10 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9A6B16] dark:text-[#E5C88B]">
                {t(CHAPTER_8.chapterLabel)} · {t(CHAPTER_8.subtitle)}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
                {t(CHAPTER_8.title)}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {CHAPTER_8.paragraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[var(--fa-text)]">
                  {t(para)}
                </p>
              ))}
            </div>
          </div>

          {/* Official Historical Timeline */}
          <div id="official-timeline" className="scroll-mt-20 space-y-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#174D38] dark:text-[#6EE7B7]">
                {t(OFFICIAL_TIMELINE.subtitle)}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
                {t(OFFICIAL_TIMELINE.title)}
              </h2>
            </div>

            <div className="relative border-s-2 border-[#174D38]/25 dark:border-[#C6A96A]/30 ms-3 sm:ms-5 space-y-6">
              {OFFICIAL_TIMELINE.entries.map((entry, idx) => (
                <motion.div
                  key={idx}
                  initial={reducedMotion ? false : { opacity: 0, x: isAr ? 16 : -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.36, delay: idx * 0.05 }}
                  className="relative ps-7 sm:ps-9"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -start-[9px] top-4 w-4 h-4 rounded-full border-2 border-[var(--fa-surface)] bg-[#174D38] dark:bg-[#C6A96A]"
                  />
                  <div className="rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
                    <span className="font-mono text-sm font-bold tabular-nums text-[#174D38] dark:text-[#E5C88B] sm:w-40 shrink-0">
                      {t(entry.date)}
                    </span>
                    <p className="text-base font-medium text-[var(--fa-text)] leading-relaxed">
                      {t(entry.event)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="text-sm italic text-[var(--fa-muted)] pt-2">
              {t(OFFICIAL_TIMELINE.precisionNote)}
            </p>
          </div>
        </div>
      </section>

      {/* 11. Future Vision & Conclusion Finale */}
      <section
        id="future-vision"
        className="scroll-mt-20 py-16 sm:py-22 bg-gradient-to-b from-[#F5EFE2] via-[#F7F3E9] to-[var(--fa-bg)] dark:from-[#0E1D16] dark:via-[#0B1712] dark:to-[var(--fa-bg)]"
      >
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Future Vision */}
          <div className="space-y-8">
            <div className="max-w-3xl space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--fa-text)]">
                {t(FUTURE_VISION.title)}
              </h2>
              {FUTURE_VISION.introParagraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[var(--fa-muted)]">
                  {t(para)}
                </p>
              ))}
              <p className="text-base font-bold text-[#174D38] dark:text-[#C6A96A] pt-1">
                {t(FUTURE_VISION.lead)}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FUTURE_VISION.points.map((point, idx) => {
                const active = selectedVisionIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedVisionIdx(idx)}
                    className={`text-start rounded-2xl border p-5 transition-all cursor-pointer flex items-baseline gap-4 ${
                      active
                        ? 'border-[#174D38] dark:border-[#C6A96A] bg-[#174D38] text-[#F7F3E9] dark:bg-[#173E2F] shadow-sm'
                        : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-primary)]'
                    }`}
                  >
                    <span
                      className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                        active ? 'text-[#F6DC97]' : 'text-[#174D38] dark:text-[#C6A96A]'
                      }`}
                    >
                      {idx + 1}.
                    </span>
                    <span className="text-base font-medium leading-relaxed">{t(point)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conclusion Finale */}
          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42 }}
            className="rounded-3xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-8 sm:p-12 space-y-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-3xl font-bold text-[var(--fa-text)]">
                {t(CHRONICLE_CONCLUSION.title)}
              </h2>
              <Layers className="w-6 h-6 text-[#C6A96A]" aria-hidden="true" />
            </div>

            <div className="space-y-4 text-base sm:text-lg leading-relaxed text-[var(--fa-muted)] max-w-3xl">
              {CHRONICLE_CONCLUSION.paragraphsBeforeBold.map((para, idx) => (
                <p key={idx}>{t(para)}</p>
              ))}
            </div>

            <div className="py-6 border-y border-[var(--fa-border)]">
              <p className="font-display text-xl sm:text-2xl font-bold leading-relaxed text-[#174D38] dark:text-[#E5C88B]">
                {t(CHRONICLE_CONCLUSION.boldStatement)}
              </p>
            </div>

            <div className="space-y-2 text-base sm:text-lg text-[var(--fa-text)]">
              <p>{t(CHRONICLE_CONCLUSION.closingLine)}</p>
              <p className="font-display font-bold text-[#174D38] dark:text-[#6EE7B7]">
                {t(CHRONICLE_CONCLUSION.signoffSlogan)}
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--fa-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs italic text-[var(--fa-muted)]">
              <span>{CHRONICLE_CONCLUSION.developerCredit}</span>
              <span className="tabular-nums">{CHRONICLE_CONCLUSION.copyright}</span>
            </div>
          </motion.article>

          {/* Quiet Governance Bottom Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[var(--fa-border)] pt-8">
            <div className="flex items-center gap-3">
              <GeometricLogo size={28} />
              <span className="text-sm font-semibold">Family Apps · 2026</span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="text-[var(--fa-muted)] hover:text-[var(--fa-primary)] dark:hover:text-[var(--fa-accent)] transition-colors cursor-pointer"
              >
                {isAr ? 'الخصوصية والأمان' : 'Privacy & Security'}
              </button>
              <button
                type="button"
                onClick={onOpenTerms}
                className="text-[var(--fa-muted)] hover:text-[var(--fa-primary)] dark:hover:text-[var(--fa-accent)] transition-colors cursor-pointer"
              >
                {isAr ? 'شروط الاستخدام' : 'Terms of Service'}
              </button>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1 text-[var(--fa-muted)] hover:text-[var(--fa-text)] transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>{isAr ? 'للأعلى' : 'Top'}</span>
              </button>
              <button
                type="button"
                onClick={onBackToHome}
                className="text-[#174D38] dark:text-[#C6A96A] font-semibold hover:underline cursor-pointer"
              >
                {isAr ? 'العودة للتطبيقات' : 'Back to Apps'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
