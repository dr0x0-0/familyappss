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
import { useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';
import { GeometricLogo } from './GeometricLogo';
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
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border-strong)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/70',
    ruleColor: '#174D38',
  },
  letters: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
  tabeeri: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
  family: {
    surface: 'bg-[var(--fa-bg-alt)]/55',
    border: 'border-[var(--fa-border-strong)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-surface)]',
    ruleColor: '#174D38',
  },
  mystories: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
  flash: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
  motivation: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
  darna: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
  calculator: {
    surface: 'bg-[var(--fa-surface)]',
    border: 'border-[var(--fa-border)]',
    accentText: 'text-[var(--fa-primary)]',
    badgeBg: 'bg-[var(--fa-bg-alt)]/60',
    ruleColor: '#174D38',
  },
};

const TRACK_ACCENTS = [
  'bg-[var(--fa-bg)] border-[var(--fa-border)] text-[var(--fa-primary)]',
  'bg-[var(--fa-bg)] border-[var(--fa-border)] text-[var(--fa-primary)]',
  'bg-[var(--fa-bg)] border-[var(--fa-border)] text-[var(--fa-primary)]',
  'bg-[var(--fa-bg)] border-[var(--fa-border)] text-[var(--fa-primary)]',
  'bg-[var(--fa-bg)] border-[var(--fa-border)] text-[var(--fa-primary)]',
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
  reducedMotion,
  onBackToHome,
  onOpenPrivacy,
  onOpenTerms,
}) => {
  const isAr = lang === 'ar';
  const overrides = useSiteOverrides();
  const [activeFilter, setActiveFilter] = useState<ProjectFilterKey>('all');
  const [activeSectionId, setActiveSectionId] = useState<string>('developer-letter');
  const [selectedVisionIdx, setSelectedVisionIdx] = useState<number>(0);

  const customAboutTitle = pickBilingualOverride(
    lang,
    overrides?.legal.aboutTitleEn,
    overrides?.legal.aboutTitleAr,
    ''
  );
  const customAboutParagraphs = pickBilingualOverride(
    lang,
    overrides?.legal.aboutBodyEn,
    overrides?.legal.aboutBodyAr,
    ''
  )
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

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
    { key: 'games_edu', label: isAr ? 'الثقافة والتعلم' : 'Culture & Learning' },
    { key: 'utilities', label: isAr ? 'الأدوات العملية' : 'Practical Utilities' },
    { key: 'ai_family', label: isAr ? 'تنظيم الأسرة' : 'Family & Planning' },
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
          className="h-[2px] w-full origin-left bg-[var(--fa-primary)]"
          style={{ scaleX: reducedMotion ? 1 : smoothProgress }}
        />
        <div className="mx-auto max-w-[1200px] px-4 h-14 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--fa-text)] hover:text-[var(--fa-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isAr ? <ArrowRight className="w-4 h-4 shrink-0" /> : <ArrowLeft className="w-4 h-4 shrink-0" />}
            <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
          </button>

          <span className="hidden md:inline-block font-display text-sm font-bold tracking-wide text-[var(--fa-text)] whitespace-nowrap shrink-0">
            Family Apps
          </span>

          <button
            type="button"
            onClick={() => jumpToSection('official-timeline')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--fa-primary)] hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'الخط الزمني' : 'Timeline'}</span>
          </button>
        </div>
      </header>

      {/* Clean Institutional Hero */}
      <section className="relative border-b border-[var(--fa-border)] py-10 sm:py-16 bg-[var(--fa-bg-alt)]/50">
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-8 space-y-4 sm:space-y-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[var(--fa-muted)]">
                <span className="font-bold text-[var(--fa-primary)]">
                  {CHRONICLE_HERO.brand}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t(CHRONICLE_HERO.period)}</span>
              </div>

              <h1
                className="font-display text-2xl sm:text-4xl lg:text-[3rem] font-bold tracking-tight leading-[1.2] text-[var(--fa-text)]"
                style={{ textWrap: 'balance' }}
              >
                {customAboutTitle || t(CHRONICLE_HERO.mainTitle)}
              </h1>

              {customAboutParagraphs.length > 0 ? (
                <div className="space-y-2.5 max-w-2xl text-base sm:text-lg font-medium text-[var(--fa-primary)] leading-relaxed">
                  {customAboutParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              ) : (
                <p className="text-base sm:text-xl font-medium text-[var(--fa-primary)] leading-snug max-w-2xl">
                  {t(CHRONICLE_HERO.subtitle)}
                </p>
              )}

              <div className="pt-4 border-t border-[var(--fa-border)] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5">
                <p className="font-display text-base sm:text-lg font-bold text-[var(--fa-text)]">
                  {CHRONICLE_HERO.sloganAr}
                </p>
                <span className="hidden sm:inline text-[var(--fa-muted)]" aria-hidden="true">
                  /
                </span>
                <p className="text-xs sm:text-sm text-[var(--fa-muted)]">
                  {CHRONICLE_HERO.sloganEn}
                </p>
              </div>
            </motion.div>

            <div className="lg:col-span-4 flex justify-start lg:justify-center">
              <div className="p-5 sm:p-7 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] flex flex-row lg:flex-col items-center lg:text-center gap-4 w-full lg:max-w-xs">
                <GeometricLogo size={56} animateLogo={false} />
                <div className="space-y-0.5 min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--fa-text)]">Mohammed Elsir</h2>
                  <p className="text-xs font-semibold text-[var(--fa-primary)]">
                    {t(DEVELOPER_LETTER.role)}
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-[var(--fa-muted)] pt-1">
                    {t(CHRONICLE_HERO.period)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Architectural Chapter Jump Rail */}
      <nav
        aria-label={isAr ? 'فهرس فصول السجل التاريخي' : 'Chronicle chapters index'}
        className="border-b border-[var(--fa-border)] bg-[var(--fa-surface)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-2.5 sm:px-6 lg:px-8 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {chapterLinks.map((item) => {
            const isActive = activeSectionId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToSection(item.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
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
        className="scroll-mt-16 border-b border-[var(--fa-border)] py-10 sm:py-16 bg-[var(--fa-bg)]"
      >
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[var(--fa-accent)]">
                {t(DEVELOPER_LETTER.kicker)}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fa-text)]">
                {t(DEVELOPER_LETTER.title)}
              </h2>
            </div>
            <Feather className="w-5 h-5 text-[var(--fa-accent)]" aria-hidden="true" />
          </div>

          <motion.article
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.28 }}
            className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-8 space-y-4 sm:space-y-5 text-sm sm:text-lg leading-relaxed text-[var(--fa-text)]"
          >
            {DEVELOPER_LETTER.paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={idx === 0 ? 'text-[var(--fa-text)] font-medium' : 'text-[var(--fa-muted)]'}
              >
                {t(para)}
              </p>
            ))}

            <div className="pt-4 border-t border-[var(--fa-border)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg sm:text-xl font-bold text-[var(--fa-primary)]">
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

      {/* 2. Verbatim Introductory Statement */}
      <section
        id="intro-statement"
        className="scroll-mt-16 border-b border-[var(--fa-border)] py-10 sm:py-16 bg-[var(--fa-surface)]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 rounded-xl bg-[var(--fa-primary)] text-[var(--fa-on-primary)] p-6 sm:p-9 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <BookOpen className="w-6 h-6 text-[#E5C88B]" aria-hidden="true" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                {t(INTRO_STATEMENT.title)}
              </h2>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/15">
              <p className="text-lg sm:text-xl font-medium leading-relaxed text-[#F7F3E9]">
                {CHRONICLE_HERO.sloganAr}
              </p>
              <p className="text-sm italic text-[#C6A96A]">{CHRONICLE_HERO.sloganEn}</p>
            </div>
          </div>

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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {CHAPTER_1.principles.map((principle, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 sm:p-5 space-y-2"
                  >
                    <span className="block font-mono text-xs font-bold tabular-nums text-[var(--fa-primary)]">
                      0{idx + 1}
                    </span>
                    <p className="text-sm sm:text-base font-medium leading-relaxed text-[var(--fa-text)]">
                      {t(principle)}
                    </p>
                  </div>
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

            {/* Interactive Category Filter Bar (scrollable on mobile) */}
            <div
              role="group"
              aria-label={isAr ? 'تصفية المشاريع' : 'Filter projects'}
              className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[var(--fa-surface)] border border-[var(--fa-border)] shrink-0"
            >
              {filterButtons.map((btn) => {
                const selected = activeFilter === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setActiveFilter(btn.key)}
                    className={`min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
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
                    className={`rounded-xl border ${theme.border} ${theme.surface} p-4 sm:p-7 flex flex-col justify-between space-y-5 ${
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {CHAPTER_3.concepts.map((concept, idx) => (
              <div
                key={concept.id}
                className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-6 space-y-3"
              >
                <span className="block font-mono text-xs font-bold tabular-nums text-[var(--fa-muted)]">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--fa-text)]">
                  {t(concept.title)}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
                  {t(concept.description)}
                </p>
              </div>
            ))}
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
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-5">
              {CHAPTER_5.tracks.map((track, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-5 sm:p-6 space-y-2.5 ${TRACK_ACCENTS[idx % TRACK_ACCENTS.length]} ${
                    idx < 2 ? 'md:col-span-3' : 'md:col-span-2'
                  }`}
                >
                  <p className="text-xs font-bold tracking-wide">
                    {t(track.order)}
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--fa-text)]">
                    {t(track.title)}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
                    {t(track.description)}
                  </p>
                </div>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {CHAPTER_7.stats.map((stat, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-7 space-y-2"
              >
                <p className="font-display text-3xl sm:text-5xl font-bold tabular-nums leading-none text-[var(--fa-primary)]">
                  {stat.count}
                </p>
                <p className="text-sm sm:text-base font-semibold leading-snug text-[var(--fa-text)]">
                  {t(stat.label)}
                </p>
              </div>
            ))}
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
          <div className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] p-5 sm:p-8 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--fa-accent)]">
                {t(CHAPTER_8.chapterLabel)} · {t(CHAPTER_8.subtitle)}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fa-text)]">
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
          <div className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-5 sm:p-10 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--fa-text)]">
                {t(CHRONICLE_CONCLUSION.title)}
              </h2>
              <Layers className="w-5 h-5 text-[var(--fa-accent)] shrink-0" aria-hidden="true" />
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
          </div>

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
