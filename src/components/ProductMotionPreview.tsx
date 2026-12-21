import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import { AppIcon } from './AppIcon';

interface ProductMotionPreviewProps {
  app: ApplicationItem;
  lang: Language;
  reducedMotion?: boolean;
  compact?: boolean;
}

interface SlideFrame {
  id: string;
  labelEn: string;
  labelAr: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
}

const SLIDE_DECKS: Record<string, SlideFrame[]> = {
  wird: [
    {
      id: 'morning',
      labelEn: 'Morning Routine',
      labelAr: 'أذكار الصباح',
      titleEn: 'Serene Daily Sequence',
      titleAr: 'تسلسل يومي هادئ للأذكار',
      bodyEn: 'Ordered remembrance cards framed in warm ivory and subtle gold.',
      bodyAr: 'بطاقات قراءة واضحة بألوان العاجي الدافئ والزمردي الهادئ.',
    },
    {
      id: 'tasbih',
      labelEn: 'Tasbih Rhythm',
      labelAr: 'عدّاد التسبيح',
      titleEn: 'Distraction-Free Counter',
      titleAr: 'عدّاد مركّز بلا تشتيت',
      bodyEn: 'Focused progress ring tracking daily counts calmly.',
      bodyAr: 'حلقة تقدم لطيفة تساعدك على إتمام وردك اليومي بسكينة.',
    },
    {
      id: 'evening',
      labelEn: 'Evening Wird',
      labelAr: 'أذكار المساء',
      titleEn: 'Balanced Night Contrast',
      titleAr: 'تباين مريح للقراءة الليلية',
      bodyEn: 'Gentle lighting contrast prepared for evening reading.',
      bodyAr: 'إضاءة بصرية رصينة تناسب أوقات المساء والسكون.',
    },
  ],
  'motivation-dose': [
    {
      id: 'card',
      labelEn: 'Daily Dose',
      labelAr: 'الجرعة اليومية',
      titleEn: 'One Thoughtful Note',
      titleAr: 'رسالة واضحة وموجزة',
      bodyEn: 'Concise encouragement crafted for quick reading without noise.',
      bodyAr: 'كلمات تشجيعية قصيرة تمنحك دفعة إيجابية ببساطة.',
    },
    {
      id: 'save',
      labelEn: 'Saved Deck',
      labelAr: 'المحفوظات',
      titleEn: 'Personal Bookmarks',
      titleAr: 'مفضلاتك الشخصية',
      bodyEn: 'Keep meaningful lines ready whenever you want to revisit them.',
      bodyAr: 'احتفظ بالعبارات القريبة إلى قلبك للرجوع إليها لاحقاً.',
    },
  ],
  'my-stories': [
    {
      id: 'step1',
      labelEn: 'Step 01 · View',
      labelAr: '١ · المشاهدة',
      titleEn: 'View Status in WhatsApp',
      titleAr: 'تصفح الحالة في واتساب',
      bodyEn: 'Open statuses inside WhatsApp or WhatsApp Business as usual.',
      bodyAr: 'شاهد الحالة في واتساب أو واتساب للأعمال بشكل طبيعي.',
    },
    {
      id: 'step2',
      labelEn: 'Step 02 · Organize',
      labelAr: '٢ · المعاينة',
      titleEn: 'Photos & Videos Separated',
      titleAr: 'فصل الصور عن الفيديو',
      bodyEn: 'My Stories lists viewed photo and video statuses cleanly.',
      bodyAr: 'يعرض التطبيق حالات الصور ومقاطع الفيديو في تبويبات واضحة.',
    },
    {
      id: 'step3',
      labelEn: 'Step 03 · Save',
      labelAr: '٣ · الحفظ',
      titleEn: 'Direct On-Device Save',
      titleAr: 'حفظ مباشر على الهاتف',
      bodyEn: 'Store selected media directly inside your local saved tab.',
      bodyAr: 'احفظ الحالة التي تختارها محلياً في جهازك بضغطة واحدة.',
    },
  ],
  'letter-challenge': [
    {
      id: 'wheel',
      labelEn: 'Word Link',
      labelAr: 'ربط الأحرف',
      titleEn: 'Link Adjacent Letters',
      titleAr: 'وصّل الأحرف لتشكيل كلمات',
      bodyEn: 'Connect crisp emerald tiles to uncover hidden words.',
      bodyAr: 'اربط بين البلاطات الذهبية والزمردية لاكتشاف الكلمات الصحيحة.',
    },
    {
      id: 'score',
      labelEn: 'Round Scoring',
      labelAr: 'النقاط التنافسية',
      titleEn: 'Streak & Length Bonus',
      titleAr: 'نقاط إضافية لسرعة البديهة',
      bodyEn: 'Longer discoveries raise your round score cleanly.',
      bodyAr: 'كل كلمة صحيحة وأطول ترفع رصيدك داخل الجولة.',
    },
  ],
  flash: [
    {
      id: 'inspect',
      labelEn: 'Storage Map',
      labelAr: 'خريطة التخزين',
      titleEn: 'Clear Space Breakdown',
      titleAr: 'توضيح أقسام المساحة',
      bodyEn: 'See how media, apps, and temporary caches use storage.',
      bodyAr: 'اعرف حجم الصور والتطبيقات والملفات المؤقتة بشفافية.',
    },
    {
      id: 'confirm',
      labelEn: 'User Control',
      labelAr: 'تحكم المستخدم',
      titleEn: 'Review Before Cleanup',
      titleAr: 'مراجعة قبل أي حذف',
      bodyEn: 'No hidden background boosts—only clear, user-confirmed cleanup.',
      bodyAr: 'لا وعود وهمية بتسريع الجهاز—تنظيف واضح بموافقتك.',
    },
  ],
  'family-app': [
    {
      id: 'circle',
      labelEn: 'Family Circle',
      labelAr: 'الدائرة العائلية',
      titleEn: 'Private Household Space',
      titleAr: 'مساحة عائلية هادئة',
      bodyEn: 'Focused updates shared strictly within your family space.',
      bodyAr: 'تواصل أسري مرتب بعيداً عن ازدحام الشبكات المفتوحة.',
    },
    {
      id: 'moments',
      labelEn: 'Shared Updates',
      labelAr: 'أخبار الأسرة',
      titleEn: 'Simple for Every Generation',
      titleAr: 'مناسب لجميع أفراد الأسرة',
      bodyEn: 'Clear typography and straightforward household coordination.',
      bodyAr: 'تصميم بسيط يسهل استخدامه على الكبار والصغار.',
    },
  ],
  tabeeri: [
    {
      id: 'compose',
      labelEn: 'Guided Pad',
      labelAr: 'مساحة التعبير',
      titleEn: 'Structured Writing Craft',
      titleAr: 'بناء الجملة والأسلوب',
      bodyEn: 'Practice clear Arabic & English phrasing in a distraction-free workspace.',
      bodyAr: 'تدرّب على صياغة الأفكار بوضوح في مساحة كتابة رصينة.',
    },
    {
      id: 'prompts',
      labelEn: 'Learning Tracks',
      labelAr: 'مسارات التعلّم',
      titleEn: 'Conceptual Study Prompts',
      titleAr: 'موضوعات تعبير متدرجة',
      bodyEn: 'Organized prompt cards guiding learners step by step.',
      bodyAr: 'محاور مقترحة تساعد المتعلم على ترتيب مقدمته وخاتمته.',
    },
  ],
  'darna-ai': [
    {
      id: 'scope',
      labelEn: 'Defined UI Scope',
      labelAr: 'نطاق الواجهة الحالي',
      titleEn: 'Structured Lesson Architecture',
      titleAr: 'بنية الدرس التعليمي',
      bodyEn: 'Clean conceptual layout separating ready UI structure from future AI.',
      bodyAr: 'عرض واضح لهيكلة الدروس التعليمية المخططة داخل دارنا AI.',
    },
    {
      id: 'future',
      labelEn: 'Planned AI Layer',
      labelAr: 'القدرات المخطط لها',
      titleEn: 'Guided Subject Walkthroughs',
      titleAr: 'شروحات تربوية متدرجة مستقبلاً',
      bodyEn: 'Future tutoring workflows under design before backend release.',
      bodyAr: 'مسارات شرح تفاعلية قيد التصميم قبل الإطلاق الكامل.',
    },
  ],
  'modern-calculator': [
    {
      id: 'precision',
      labelEn: 'Everyday Speed',
      labelAr: 'سرعة ودقة يومية',
      titleEn: 'Crisp Numeric Readability',
      titleAr: 'عرض واضح ومنظم للأرقام',
      bodyEn: 'High-contrast arithmetic display built for fast, error-free calculations.',
      bodyAr: 'شاشة عالية الوضوح تسهّل قراءة المعادلة والنتيجة الفورية بدقة.',
    },
    {
      id: 'keypad',
      labelEn: 'Balanced Layout',
      labelAr: 'لوحة أزرار متزنة',
      titleEn: 'Ergonomic Modern Keypad',
      titleAr: 'لوحة مفاتيح عصرية ومريحة',
      bodyEn: 'Spacious emerald and gold operation keys crafted for effortless tapping.',
      bodyAr: 'أزرار حسابية مريحة ومتباعدة للعمليات الأساسية والنسب المئوية.',
    },
    {
      id: 'apk',
      labelEn: 'Completed Release',
      labelAr: 'نسخة مكتملة',
      titleEn: 'Direct Android APK Available',
      titleAr: 'تطبيق أندرويد جاهز للتحميل',
      bodyEn: 'Completed product in Family Apps with its official Android package linked.',
      bodyAr: 'تطبيق مكتمل ضمن المنظومة ومتاح للتحميل المباشر بصيغة APK.',
    },
  ],
};

const MOTIVATION_CARDS = [
  {
    en: 'Steady, quiet progress compounds further than hurried intensity.',
    ar: 'التقدّم الهادئ والمنتظم يبني أثراً أعمق من الاندفاع المؤقت.',
    themeEn: 'Persistence',
    themeAr: 'الاستمرارية',
  },
  {
    en: 'Clarity begins the moment you remove what was never necessary.',
    ar: 'يبدأ الوضوح الحقيقي حين نزيل كل ما لا يضيف قيمة فعلية.',
    themeEn: 'Clarity',
    themeAr: 'الصفاء',
  },
  {
    en: 'Small daily habits shape the foundation of meaningful craft.',
    ar: 'العادات الصغيرة اليومية هي الأساس المتين لكل عمل متقن.',
    themeEn: 'Craft',
    themeAr: 'الإتقان',
  },
];

const ADHKAR_SAMPLES = [
  {
    titleEn: 'Morning Remembrance',
    titleAr: 'ذِكر الصباح',
    textAr: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ',
    textEn: 'We have entered a new morning and with it all dominion belongs to God.',
    target: 33,
  },
  {
    titleEn: 'Tasbih Cycle',
    titleAr: 'التسبيح اليومي',
    textAr: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    textEn: 'Glory and praise be to God; Glory be to God the Supreme.',
    target: 33,
  },
];

const LETTER_PUZZLE_SETS = {
  ar: {
    letters: ['و', 'ر', 'د', 'ق', 'ل', 'م'],
    validWords: ['ورد', 'قلم', 'دور', 'رد', 'قم', 'ود'],
  },
  en: {
    letters: ['W', 'I', 'R', 'D', 'A', 'M'],
    validWords: ['WIRD', 'WARD', 'MIND', 'WARM', 'AIM', 'DAM', 'RAM'],
  },
};

export const ProductMotionPreview: React.FC<ProductMotionPreviewProps> = ({
  app,
  lang,
  reducedMotion = false,
  compact = false,
}) => {
  const isAr = lang === 'ar';
  const slides = SLIDE_DECKS[app.slug] ?? SLIDE_DECKS.wird;

  const [activeSlide, setActiveSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(!reducedMotion);

  // Per-app interactive mockup state
  const [wirdIdx, setWirdIdx] = useState(0);
  const [wirdCount, setWirdCount] = useState(12);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [savedQuotes, setSavedQuotes] = useState<number[]>([0]);
  const [storiesTab, setStoriesTab] = useState<'photos' | 'videos' | 'saved'>('photos');
  const [savedStoryIds, setSavedStoryIds] = useState<string[]>(['s-1']);
  const [letterSelected, setLetterSelected] = useState<number[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [flashTempCleared, setFlashTempCleared] = useState(false);
  const [familyFilter, setFamilyFilter] = useState<'updates' | 'gatherings'>('updates');
  const [tabeeriPromptIdx, setTabeeriPromptIdx] = useState(0);
  const [tabeeriDraft, setTabeeriDraft] = useState(
    isAr
      ? 'الفكرة الواضحة تبدأ بجملة مستقيمة ومعنى محدد.'
      : 'A thoughtful sentence begins with clear intent and calm rhythm.'
  );
  const [darnaTrack, setDarnaTrack] = useState<'defined' | 'planned'>('defined');
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<'+' | '-' | '×' | '÷' | null>(null);
  const [calcFresh, setCalcFresh] = useState(false);

  const runCalcOperation = (a: number, b: number, op: '+' | '-' | '×' | '÷'): number => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? NaN : a / b;
    }
  };

  const formatCalcNum = (num: number): string => {
    if (!Number.isFinite(num)) return isAr ? 'خطأ' : 'Error';
    const rounded = Number(num.toPrecision(10));
    return String(rounded);
  };

  const handleCalcDigit = (digit: string) => {
    if (calcDisplay === 'Error' || calcDisplay === 'خطأ') {
      setCalcDisplay(digit === '.' ? '0.' : digit);
      setCalcFresh(false);
      return;
    }
    if (calcFresh) {
      setCalcDisplay(digit === '.' ? '0.' : digit);
      setCalcFresh(false);
      return;
    }
    if (digit === '.') {
      if (calcDisplay.includes('.')) return;
      setCalcDisplay(`${calcDisplay}.`);
      return;
    }
    setCalcDisplay(calcDisplay === '0' ? digit : `${calcDisplay.slice(0, 11)}${digit}`);
  };

  const handleCalcOperator = (op: '+' | '-' | '×' | '÷') => {
    const current = parseFloat(calcDisplay);
    if (!Number.isFinite(current)) return;
    if (calcPrev !== null && calcOp && !calcFresh) {
      const next = runCalcOperation(calcPrev, current, calcOp);
      setCalcPrev(Number.isFinite(next) ? next : null);
      setCalcDisplay(formatCalcNum(next));
    } else {
      setCalcPrev(current);
    }
    setCalcOp(op);
    setCalcFresh(true);
  };

  const handleCalcEquals = () => {
    if (calcPrev === null || !calcOp) return;
    const current = parseFloat(calcDisplay);
    if (!Number.isFinite(current)) return;
    const res = runCalcOperation(calcPrev, current, calcOp);
    setCalcDisplay(formatCalcNum(res));
    setCalcPrev(null);
    setCalcOp(null);
    setCalcFresh(true);
  };

  const handleCalcClear = () => {
    setCalcDisplay('0');
    setCalcPrev(null);
    setCalcOp(null);
    setCalcFresh(false);
  };

  const handleCalcPercent = () => {
    const current = parseFloat(calcDisplay);
    if (!Number.isFinite(current)) return;
    setCalcDisplay(formatCalcNum(current / 100));
  };

  // Reset mockup state smoothly when app switches
  useEffect(() => {
    setActiveSlide(0);
    setAutoPlay(!reducedMotion);
    setLetterSelected([]);
    setFoundWords([]);
    setFlashTempCleared(false);
    setCalcDisplay('0');
    setCalcPrev(null);
    setCalcOp(null);
    setCalcFresh(false);
  }, [app.slug, reducedMotion]);

  // Smooth motion storyboard playback inside phone mockup
  useEffect(() => {
    if (!autoPlay || reducedMotion || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoPlay, reducedMotion, slides.length]);

  const currentSlide = slides[activeSlide % slides.length];
  const primaryHex = app.brandSignature?.primaryHex ?? 'var(--fa-primary)';
  const accentHex = app.brandSignature?.accentHex ?? 'var(--fa-accent)';

  const puzzle = LETTER_PUZZLE_SETS[lang];
  const composedWord = letterSelected.map((idx) => puzzle.letters[idx]).join('');
  const wordRecognized =
    composedWord.length >= 2 &&
    puzzle.validWords.includes(composedWord.toUpperCase());

  const handleTilePress = (idx: number) => {
    if (letterSelected.includes(idx)) {
      setLetterSelected((prev) => prev.filter((item) => item !== idx));
      return;
    }
    const next = [...letterSelected, idx];
    const nextWord = next.map((i) => puzzle.letters[i]).join('');
    if (
      nextWord.length >= 2 &&
      puzzle.validWords.includes(nextWord.toUpperCase()) &&
      !foundWords.includes(nextWord)
    ) {
      setFoundWords((prev) => [...prev, nextWord]);
      setLetterSelected([]);
    } else if (next.length >= 4) {
      setLetterSelected([idx]);
    } else {
      setLetterSelected(next);
    }
  };

  return (
    <div
      data-testid={`product-motion-preview-${app.slug}`}
      className={`grid grid-cols-1 gap-6 ${compact ? '' : 'lg:grid-cols-12 lg:items-center'}`}
    >
      {/* Smartphone Animated Showcase Frame */}
      <div className={compact ? 'mx-auto w-full max-w-[320px]' : 'lg:col-span-5 flex flex-col items-center'}>
        <div
          className="relative w-full max-w-[300px] rounded-[2.2rem] border-[6px] border-[#1A2420] bg-[#0F1714] p-2.5 shadow-2xl"
        >
          {/* Phone speaker notch */}
          <div className="mx-auto mb-2.5 h-1.5 w-14 rounded-full bg-white/15" />

          {/* Phone Screen */}
          <div
            className="relative overflow-hidden rounded-[1.5rem] bg-[var(--fa-bg)] text-[var(--fa-text)] border border-[var(--fa-border)] min-h-[370px] flex flex-col justify-between p-4"
          >
            {/* App Screen Top Bar */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--fa-border)]">
              <div className="flex items-center gap-2 min-w-0">
                <AppIcon app={app} size={28} />
                <div className="min-w-0">
                  <p className="font-display text-xs font-semibold truncate">{app.name[lang]}</p>
                  <p className="text-[10px] text-[var(--fa-muted)] truncate">
                    {isAr ? currentSlide.labelAr : currentSlide.labelEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? 'Pause preview walkthrough' : 'Play preview walkthrough'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-primary)] cursor-pointer shrink-0"
              >
                {autoPlay ? <Pause size={12} /> : <Play size={12} />}
              </button>
            </div>

            {/* Animated Interactive Phone Viewport */}
            <div className="my-3 flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${app.slug}-${activeSlide}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-3"
                >
                  {/* WIRD Phone View */}
                  {app.slug === 'wird' && (
                    <div className="rounded-xl border border-[#C6A96A]/40 bg-[#F7F3E9] text-[#143D2C] p-4 space-y-3 text-center">
                      <span className="text-[10px] font-semibold tracking-wider uppercase text-[#9A7228]">
                        {isAr ? ADHKAR_SAMPLES[wirdIdx].titleAr : ADHKAR_SAMPLES[wirdIdx].titleEn}
                      </span>
                      <p dir="rtl" className="font-display text-base font-semibold leading-relaxed">
                        {ADHKAR_SAMPLES[wirdIdx].textAr}
                      </p>
                      <div className="pt-2 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setWirdCount((c) => (c >= 33 ? 0 : c + 1))}
                          className="h-14 w-14 rounded-full bg-[#174D38] text-[#F7F3E9] font-display text-lg font-semibold tabular-nums shadow-sm cursor-pointer active:scale-95 transition-transform"
                        >
                          {wirdCount}
                        </button>
                      </div>
                      <p className="text-[10px] text-[#143D2C]/70">
                        {isAr ? 'انقر الدائرة للتسبيح (الهدف 33)' : 'Tap circle to count (target 33)'}
                      </p>
                    </div>
                  )}

                  {/* MOTIVATION DOSE Phone View */}
                  {app.slug === 'motivation-dose' && (
                    <div className="rounded-xl border border-[#C6A96A]/45 bg-[#FBF7EE] text-[#1E2E26] p-4 space-y-3">
                      <div className="flex items-center justify-between text-[10px] text-[#9A7228] font-semibold">
                        <span>
                          {isAr
                            ? MOTIVATION_CARDS[quoteIdx].themeAr
                            : MOTIVATION_CARDS[quoteIdx].themeEn}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSavedQuotes((prev) =>
                              prev.includes(quoteIdx)
                                ? prev.filter((q) => q !== quoteIdx)
                                : [...prev, quoteIdx]
                            )
                          }
                          aria-label="Save quote"
                          className="text-[#174D38] cursor-pointer"
                        >
                          <Bookmark
                            size={14}
                            fill={savedQuotes.includes(quoteIdx) ? 'currentColor' : 'none'}
                          />
                        </button>
                      </div>
                      <p className="font-display text-sm font-medium leading-relaxed">
                        “{isAr ? MOTIVATION_CARDS[quoteIdx].ar : MOTIVATION_CARDS[quoteIdx].en}”
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATION_CARDS.length)}
                        className="w-full rounded-lg bg-[#174D38] py-2 text-[11px] font-semibold text-[#F7F3E9] cursor-pointer"
                      >
                        {isAr ? 'بطاقة تحفيزية تالية' : 'Next Encouraging Note'}
                      </button>
                    </div>
                  )}

                  {/* MY STORIES Phone View */}
                  {app.slug === 'my-stories' && (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--fa-bg-alt)] p-1 text-[10px] font-semibold">
                        {(['photos', 'videos', 'saved'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setStoriesTab(tab)}
                            className={`rounded-md py-1.5 cursor-pointer ${
                              storiesTab === tab
                                ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                                : 'text-[var(--fa-muted)]'
                            }`}
                          >
                            {tab === 'photos'
                              ? isAr
                                ? 'الصور'
                                : 'Photos'
                              : tab === 'videos'
                              ? isAr
                                ? 'الفيديو'
                                : 'Videos'
                              : isAr
                              ? `المحفوظ (${savedStoryIds.length})`
                              : `Saved (${savedStoryIds.length})`}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 's-1', labelEn: 'Nature Frame', labelAr: 'صورة حالة ١' },
                          { id: 's-2', labelEn: 'City Clip', labelAr: 'مقطع حالة ٢' },
                        ].map((item) => {
                          const isSaved = savedStoryIds.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-2.5 space-y-2"
                            >
                              <div className="h-16 rounded-lg bg-gradient-to-br from-[#166047]/20 to-[#C6A96A]/25 flex items-center justify-center text-[10px] font-medium">
                                {isAr ? item.labelAr : item.labelEn}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setSavedStoryIds((prev) =>
                                    prev.includes(item.id)
                                      ? prev.filter((s) => s !== item.id)
                                      : [...prev, item.id]
                                  )
                                }
                                className="w-full rounded-md border border-[var(--fa-border-strong)] py-1 text-[10px] font-semibold text-[var(--fa-primary)] cursor-pointer"
                              >
                                {isSaved
                                  ? isAr
                                    ? 'تم الحفظ'
                                    : 'Saved'
                                  : isAr
                                  ? 'حفظ محلي'
                                  : 'Save Locally'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* LETTER CHALLENGE Phone View */}
                  {app.slug === 'letter-challenge' && (
                    <div className="space-y-3 text-center">
                      <div className="rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] py-2 px-3 min-h-[34px] flex items-center justify-between text-xs">
                        <span className="font-display font-bold tracking-wider text-[var(--fa-primary)]">
                          {composedWord || (isAr ? 'اختر الأحرف...' : 'Tap letters...')}
                        </span>
                        <span className="text-[10px] text-[var(--fa-accent)] font-semibold">
                          {foundWords.length} {isAr ? 'كلمات' : 'words'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {puzzle.letters.map((char, idx) => {
                          const active = letterSelected.includes(idx);
                          return (
                            <button
                              key={`${char}-${idx}`}
                              type="button"
                              onClick={() => handleTilePress(idx)}
                              className={`h-11 rounded-xl font-display text-base font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'border-[#C6A96A] bg-[#174D38] text-[#F7F3E9] scale-95'
                                  : 'border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[#C6A96A]'
                              }`}
                            >
                              {char}
                            </button>
                          );
                        })}
                      </div>
                      {wordRecognized && (
                        <p className="text-[11px] font-semibold text-emerald-600">
                          {isAr ? 'كلمة صحيحة!' : 'Word matched!'}
                        </p>
                      )}
                    </div>
                  )}

                  {/* FLASH Phone View (Zero fake boost/virus claims) */}
                  {app.slug === 'flash' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-[var(--fa-primary)]">
                          <HardDrive size={14} />
                          <span>{isAr ? 'توزيع المساحة التوضيحي' : 'Storage Breakdown'}</span>
                        </span>
                        <span className="tabular-nums text-[10px] text-[var(--fa-muted)]">
                          {flashTempCleared ? '41.2 / 64 GB' : '42.0 / 64 GB'}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-[11px]">
                        {[
                          { labelEn: 'Photos & Media', labelAr: 'الصور والوسائط', val: '22.4 GB', pct: '55%' },
                          { labelEn: 'Applications', labelAr: 'التطبيقات', val: '18.8 GB', pct: '40%' },
                          {
                            labelEn: 'Temporary Cache',
                            labelAr: 'المخلفات المؤقتة',
                            val: flashTempCleared ? '0.0 GB' : '0.8 GB',
                            pct: flashTempCleared ? '0%' : '14%',
                          },
                        ].map((row) => (
                          <div key={row.labelEn} className="space-y-1">
                            <div className="flex justify-between">
                              <span>{isAr ? row.labelAr : row.labelEn}</span>
                              <span className="tabular-nums font-semibold">{row.val}</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[var(--fa-border)] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{ width: row.pct, backgroundColor: primaryHex }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setFlashTempCleared((c) => !c)}
                        className="w-full rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] py-2 text-[11px] font-semibold text-[var(--fa-primary)] cursor-pointer"
                      >
                        {flashTempCleared
                          ? isAr
                            ? 'إعادة المحاكاة'
                            : 'Reset Preview'
                          : isAr
                          ? 'تأكيد تنظيف المؤقت (0.8 GB)'
                          : 'Confirm Clean Cache (0.8 GB)'}
                      </button>
                    </div>
                  )}

                  {/* FAMILY APP Phone View (No independent audit claims) */}
                  {app.slug === 'family-app' && (
                    <div className="space-y-2.5">
                      <div className="flex gap-1.5 text-[10px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setFamilyFilter('updates')}
                          className={`flex-1 rounded-lg py-1.5 cursor-pointer ${
                            familyFilter === 'updates'
                              ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'bg-[var(--fa-surface)] border border-[var(--fa-border)]'
                          }`}
                        >
                          {isAr ? 'مستجدات الأسرة' : 'Household Notes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setFamilyFilter('gatherings')}
                          className={`flex-1 rounded-lg py-1.5 cursor-pointer ${
                            familyFilter === 'gatherings'
                              ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'bg-[var(--fa-surface)] border border-[var(--fa-border)]'
                          }`}
                        >
                          {isAr ? 'اللقاءات' : 'Gatherings'}
                        </button>
                      </div>
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-3 space-y-1.5 text-xs">
                        <div className="flex items-center gap-1.5 text-[var(--fa-accent)] font-semibold text-[10px]">
                          <Users size={12} />
                          <span>{isAr ? 'المساحة الخاصة' : 'Private Family Space'}</span>
                        </div>
                        <p className="font-semibold">
                          {familyFilter === 'updates'
                            ? isAr
                              ? 'تذكير عشاء الجمعة عند الساعة 7 مساءً'
                              : 'Friday family dinner scheduled for 7:00 PM'
                            : isAr
                            ? 'رحلة العائلة — عطلة نهاية الأسبوع'
                            : 'Weekend outdoor family gathering'}
                        </p>
                        <p className="text-[10px] text-[var(--fa-muted)]">
                          {isAr ? 'مشاركة هادئة داخل دائرة الأسرة فقط' : 'Shared quietly within your family circle'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* TA'BEERI Phone View */}
                  {app.slug === 'tabeeri' && (
                    <div className="space-y-2.5">
                      <div className="rounded-xl border border-[var(--fa-border)] bg-[#F7F3E9] text-[#1D352A] p-3 space-y-2">
                        <span className="text-[10px] font-semibold text-[#9A7228]">
                          {isAr ? 'نموذج تعبير موجّه' : 'Guided Writing Prompt'}
                        </span>
                        <p className="text-xs font-medium leading-relaxed">{tabeeriDraft}</p>
                        <div className="flex justify-between text-[10px] text-[#1D352A]/65 tabular-nums">
                          <span>
                            {isAr ? 'الكلمات:' : 'Words:'}{' '}
                            {tabeeriDraft.trim() ? tabeeriDraft.trim().split(/\s+/).length : 0}
                          </span>
                          <span>{isAr ? 'مشروع قيد التطوير' : 'In Development'}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DARNA AI Phone View */}
                  {app.slug === 'darna-ai' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setDarnaTrack('defined')}
                          className={`flex-1 rounded-lg py-1.5 cursor-pointer ${
                            darnaTrack === 'defined'
                              ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'bg-[var(--fa-surface)] border border-[var(--fa-border)]'
                          }`}
                        >
                          {isAr ? 'التصميم الحالي' : 'Current Scope'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDarnaTrack('planned')}
                          className={`flex-1 rounded-lg py-1.5 cursor-pointer ${
                            darnaTrack === 'planned'
                              ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                              : 'bg-[var(--fa-surface)] border border-[var(--fa-border)]'
                          }`}
                        >
                          {isAr ? 'المخطط مستقبلاً' : 'Planned AI'}
                        </button>
                      </div>
                      <div className="rounded-xl border border-[#C6A96A]/45 bg-[var(--fa-surface)] p-3 space-y-1.5 text-xs">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--fa-accent)]">
                          <Sparkles size={12} />
                          <span>
                            {darnaTrack === 'defined'
                              ? isAr
                                ? 'هيكلة واجهة الدروس'
                                : 'Lesson UI Concept'
                              : isAr
                              ? 'شرح ذكي متدرج (قريباً)'
                              : 'Guided Study AI (Planned)'}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[var(--fa-muted)]">
                          {darnaTrack === 'defined'
                            ? isAr
                              ? 'واجهة مفهومية تحدد نطاق المشروع التربوي بشفافية كاملة.'
                              : 'Conceptual study interface outlining the educational structure honestly.'
                            : isAr
                            ? 'توليد أمثلة مبسطة واختبارات فهم خطوة بخطوة عند إتاحة المحرك التعليمي.'
                            : 'Step-by-step concept breakdowns and practice checks scheduled for future builds.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* MODERN CALCULATOR Phone View */}
                  {app.slug === 'modern-calculator' && (
                    <div dir="ltr" className="rounded-xl border border-[#C6A96A]/45 bg-[#0E2F2B] text-[#F7F3E9] p-3 space-y-2.5">
                      <div className="rounded-lg bg-[#091F1C] border border-white/10 px-3 py-2 text-right">
                        <span className="block text-[10px] font-mono text-[#C6A96A] min-h-[14px] tabular-nums">
                          {calcPrev !== null && calcOp ? `${formatCalcNum(calcPrev)} ${calcOp}` : ' '}
                        </span>
                        <span
                          data-testid="calc-preview-display"
                          className="block font-mono text-xl font-bold tracking-tight text-[#FAF6EE] tabular-nums truncate"
                        >
                          {calcDisplay}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 text-xs font-mono font-semibold">
                        <button
                          type="button"
                          onClick={handleCalcClear}
                          className="h-8 rounded-md bg-[#C6A96A]/20 text-[#E8C57B] hover:bg-[#C6A96A]/35 cursor-pointer"
                        >
                          C
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCalcDisplay((d) => (d.length > 1 && d !== 'Error' ? d.slice(0, -1) : '0'))
                          }
                          className="h-8 rounded-md bg-white/10 text-[#F7F3E9] hover:bg-white/20 cursor-pointer"
                        >
                          ⌫
                        </button>
                        <button
                          type="button"
                          onClick={handleCalcPercent}
                          className="h-8 rounded-md bg-white/10 text-[#F7F3E9] hover:bg-white/20 cursor-pointer"
                        >
                          %
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCalcOperator('÷')}
                          className="h-8 rounded-md bg-[#C6A96A] text-[#0E2F2B] hover:brightness-105 cursor-pointer"
                        >
                          ÷
                        </button>

                        {(['7', '8', '9'] as const).map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => handleCalcDigit(n)}
                            className="h-8 rounded-md bg-[#164640] text-[#F7F3E9] hover:bg-[#1E5951] cursor-pointer"
                          >
                            {n}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleCalcOperator('×')}
                          className="h-8 rounded-md bg-[#C6A96A] text-[#0E2F2B] hover:brightness-105 cursor-pointer"
                        >
                          ×
                        </button>

                        {(['4', '5', '6'] as const).map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => handleCalcDigit(n)}
                            className="h-8 rounded-md bg-[#164640] text-[#F7F3E9] hover:bg-[#1E5951] cursor-pointer"
                          >
                            {n}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleCalcOperator('-')}
                          className="h-8 rounded-md bg-[#C6A96A] text-[#0E2F2B] hover:brightness-105 cursor-pointer"
                        >
                          −
                        </button>

                        {(['1', '2', '3'] as const).map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => handleCalcDigit(n)}
                            className="h-8 rounded-md bg-[#164640] text-[#F7F3E9] hover:bg-[#1E5951] cursor-pointer"
                          >
                            {n}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => handleCalcOperator('+')}
                          className="h-8 rounded-md bg-[#C6A96A] text-[#0E2F2B] hover:brightness-105 cursor-pointer"
                        >
                          +
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCalcDigit('0')}
                          className="col-span-2 h-8 rounded-md bg-[#164640] text-[#F7F3E9] hover:bg-[#1E5951] cursor-pointer"
                        >
                          0
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCalcDigit('.')}
                          className="h-8 rounded-md bg-[#164640] text-[#F7F3E9] hover:bg-[#1E5951] cursor-pointer"
                        >
                          .
                        </button>
                        <button
                          type="button"
                          onClick={handleCalcEquals}
                          className="h-8 rounded-md bg-[#2A8C72] text-white hover:brightness-110 cursor-pointer"
                        >
                          =
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Slide Storyboard Caption inside screen */}
                  <div className="rounded-lg bg-[var(--fa-bg-alt)]/80 px-3 py-2 text-[11px] leading-relaxed border border-[var(--fa-border)]">
                    <strong className="block font-semibold text-[var(--fa-text)]">
                      {isAr ? currentSlide.titleAr : currentSlide.titleEn}
                    </strong>
                    <span className="text-[var(--fa-muted)]">
                      {isAr ? currentSlide.bodyAr : currentSlide.bodyEn}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Slide Stepper Footer */}
            <div className="pt-2 border-t border-[var(--fa-border)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveSlide(idx);
                    }}
                    aria-label={isAr ? s.labelAr : s.labelEn}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === activeSlide
                        ? 'w-5 bg-[var(--fa-primary)]'
                        : 'w-2 bg-[var(--fa-border-strong)]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[9px] font-medium text-[var(--fa-muted)]">
                {app.visualPresentationType === 'concept_preview'
                  ? isAr
                    ? 'معاينة مفهومية'
                    : 'Conceptual Preview'
                  : isAr
                  ? 'عرض توضيحي'
                  : 'Illustrative Preview'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Companion Interactive Sandbox Controls (Shown in Full Product View) */}
      {!compact && (
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--fa-border)] pb-4">
            <div>
              <span
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: accentHex }}
              >
                {app.visualPresentationType === 'concept_preview'
                  ? isAr
                    ? 'نموذج مفهومي تفاعلي'
                    : 'Conceptual Interactive Walkthrough'
                  : isAr
                  ? 'معاينة تفاعلية للواجهة'
                  : 'Interactive UI Walkthrough'}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-semibold mt-0.5">
                {isAr ? currentSlide.titleAr : currentSlide.titleEn}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
                }}
                aria-label="Previous frame"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] hover:border-[var(--fa-accent)] cursor-pointer"
              >
                {isAr ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveSlide((prev) => (prev + 1) % slides.length);
                }}
                aria-label="Next frame"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] hover:border-[var(--fa-accent)] cursor-pointer"
              >
                {isAr ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
            </div>
          </div>

          {/* Storyboard Scene Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveSlide(idx);
                }}
                className={`rounded-xl border p-3 text-start transition-colors cursor-pointer ${
                  idx === activeSlide
                    ? 'border-[var(--fa-primary)] bg-[var(--fa-bg)] text-[var(--fa-text)]'
                    : 'border-[var(--fa-border)] bg-[var(--fa-bg)]/50 text-[var(--fa-muted)] hover:border-[var(--fa-accent)]'
                }`}
              >
                <span className="block text-[11px] font-semibold text-[var(--fa-accent)] tabular-nums">
                  0{idx + 1} · {isAr ? s.labelAr : s.labelEn}
                </span>
                <span className="mt-1 block text-xs font-semibold text-[var(--fa-text)]">
                  {isAr ? s.titleAr : s.titleEn}
                </span>
              </button>
            ))}
          </div>

          {/* Interactive Hands-On Area per Product */}
          <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-bg)] p-5 space-y-4">
            {app.slug === 'wird' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    {ADHKAR_SAMPLES.map((sample, i) => (
                      <button
                        key={sample.titleEn}
                        type="button"
                        onClick={() => {
                          setWirdIdx(i);
                          setWirdCount(0);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          wirdIdx === i
                            ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                            : 'border border-[var(--fa-border)] bg-[var(--fa-surface)]'
                        }`}
                      >
                        {isAr ? sample.titleAr : sample.titleEn}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setWirdCount(0)}
                    className="inline-flex items-center gap-1.5 text-xs text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>{isAr ? 'تصفير العدّاد' : 'Reset Count'}</span>
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                  {isAr ? ADHKAR_SAMPLES[wirdIdx].textAr : ADHKAR_SAMPLES[wirdIdx].textEn}
                </p>
              </div>
            )}

            {app.slug === 'motivation-dose' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[var(--fa-muted)]">
                  {isAr
                    ? `محفوظاتك الحالية في المعاينة: ${savedQuotes.length} بطاقات`
                    : `Bookmarked reflection cards in preview: ${savedQuotes.length}`}
                </p>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATION_CARDS.length)}
                  className="rounded-lg bg-[var(--fa-primary)] px-4 py-2 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                >
                  {isAr ? 'استعراض جرعة أخرى' : 'Browse Next Reflection'}
                </button>
              </div>
            )}

            {app.slug === 'my-stories' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {[
                  {
                    step: '01',
                    en: 'Open statuses inside WhatsApp or WhatsApp Business first.',
                    ar: 'افتح الحالات داخل واتساب أو واتساب للأعمال أولاً.',
                  },
                  {
                    step: '02',
                    en: 'Return to My Stories to view photos and clips clearly.',
                    ar: 'افتح تطبيق My Stories لتصفح الصور والمقاطع بوضوح.',
                  },
                  {
                    step: '03',
                    en: 'Save selected media locally into your device archive.',
                    ar: 'احفظ الحالة المختارة محلياً داخل أرشيف جهازك.',
                  },
                ].map((s) => (
                  <div key={s.step} className="rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] p-3 space-y-1">
                    <span className="tabular-nums font-bold text-[var(--fa-accent)]">{s.step}</span>
                    <p className="text-[var(--fa-muted)] leading-relaxed">{isAr ? s.ar : s.en}</p>
                  </div>
                ))}
              </div>
            )}

            {app.slug === 'letter-challenge' && (
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--fa-text)]">
                    {isAr ? 'أمثلة كلمات يمكنك تشكيلها على الهاتف:' : 'Sample words to form on screen:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setLetterSelected([]);
                      setFoundWords([]);
                    }}
                    className="inline-flex items-center gap-1 text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>{isAr ? 'إعادة' : 'Reset'}</span>
                  </button>
                </div>
                <p className="text-[var(--fa-muted)]">
                  {isAr
                    ? 'جرّب تركيب كلمات مثل: ورد، قلم، دور مباشرة داخل الهاتف المجاور.'
                    : 'Tap tiles inside the phone screen to spell words like WIRD, WARD, MIND, or WARM.'}
                </p>
              </div>
            )}

            {app.slug === 'flash' && (
              <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                {isAr
                  ? 'مفهوم FLASH يركز على الشفافية الكاملة في قراءة استهلاك المساحة وتنظيف الملفات المؤقتة بموافقة المستخدم—دون أي وعود وهمية بتسريع المعالج أو إزالة الفيروسات.'
                  : 'The FLASH utility concept centers on transparent storage visibility and user-confirmed temporary file cleanup—without misleading claims of boosting hardware speed or scanning viruses.'}
              </p>
            )}

            {app.slug === 'family-app' && (
              <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                {isAr
                  ? 'تطبيق العائلة مخصص لتجميع أفراد الأسرة في بيئة إلكترونية خاصة وبسيطة للملاحظات واللقاءات المشتركة.'
                  : 'Family App is shaped around bringing family members together in a quiet, private electronic space for household coordination and shared updates.'}
              </p>
            )}

            {app.slug === 'tabeeri' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2 text-xs">
                  {[
                    { en: 'Descriptive Sentence', ar: 'جملة وصفية' },
                    { en: 'Study Summary', ar: 'تلخيص فكرة' },
                  ].map((p, i) => (
                    <button
                      key={p.en}
                      type="button"
                      onClick={() => {
                        setTabeeriPromptIdx(i);
                        setTabeeriDraft(
                          i === 0
                            ? isAr
                              ? 'الفكرة الواضحة تبدأ بجملة مستقيمة ومعنى محدد.'
                              : 'A thoughtful sentence begins with clear intent and calm rhythm.'
                            : isAr
                            ? 'تنظيم الأفكار يساعد المتعلم على التعبير بثقة واتزان.'
                            : 'Organizing key thoughts helps every learner write with confidence.'
                        );
                      }}
                      className={`rounded-lg px-3 py-1.5 font-semibold cursor-pointer ${
                        tabeeriPromptIdx === i
                          ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'border border-[var(--fa-border)] bg-[var(--fa-surface)]'
                      }`}
                    >
                      {isAr ? p.ar : p.en}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={tabeeriDraft}
                  onChange={(e) => setTabeeriDraft(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 text-xs text-[var(--fa-text)]"
                />
              </div>
            )}

            {app.slug === 'darna-ai' && (
              <div className="flex items-start gap-2.5 text-xs text-[var(--fa-muted)]">
                <Check size={15} className="text-[var(--fa-accent)] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isAr
                    ? 'تفصل صفحة دارنا AI بوضوح بين التصميم المفاهيمي والهيكلة التعليمية الحالية وبين قدرات الذكاء الاصطناعي التفاعلية المخطط لإضافتها.'
                    : 'Darna AI maintains an explicit boundary between the currently defined lesson UI architecture and planned future AI tutoring workflows.'}
                </p>
              </div>
            )}

            {app.slug === 'modern-calculator' && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--fa-text)]">
                    {isAr
                      ? 'جرّب آلة الحاسبة التفاعلية في الهاتف أو اختر مثالاً سريعاً:'
                      : 'Test live arithmetic inside the phone or load a quick calculation:'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCalcClear}
                    className="inline-flex items-center gap-1 text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    <span>{isAr ? 'تصفير' : 'Clear'}</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: '245 × 12 = 2940', val: '2940' },
                    { label: '1500 ÷ 4 = 375', val: '375' },
                    { label: '128 + 64 = 192', val: '192' },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setCalcPrev(null);
                        setCalcOp(null);
                        setCalcDisplay(preset.val);
                        setCalcFresh(true);
                      }}
                      className="rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] px-3 py-1.5 font-mono text-[11px] font-semibold text-[var(--fa-primary)] hover:border-[var(--fa-accent)] cursor-pointer tabular-nums"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
