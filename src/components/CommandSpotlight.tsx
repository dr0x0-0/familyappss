import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Download,
  FileText,
  Gamepad2,
  Globe,
  Info,
  Layers,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';

interface CommandSpotlightProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  sanctuaryMode: boolean;
  applications: ApplicationItem[];
  onToggleLanguage: () => void;
  onToggleSanctuary: () => void;
  onInspectApp: (app: ApplicationItem) => void;
  onLaunchTheater: (app: ApplicationItem) => void;
  onNavigateToDownload: (app: ApplicationItem) => void;
  onNavigateRoute: (route: 'universe' | 'about' | 'privacy' | 'terms' | 'compare' | 'games') => void;
}

interface SpotlightItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  keywords: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  action: () => void;
}

export const CommandSpotlight: React.FC<CommandSpotlightProps> = ({
  isOpen,
  onClose,
  lang,
  sanctuaryMode,
  applications,
  onToggleLanguage,
  onToggleSanctuary,
  onInspectApp,
  onLaunchTheater,
  onNavigateToDownload,
  onNavigateRoute,
}) => {
  const isAr = lang === 'ar';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const items = useMemo<SpotlightItem[]>(() => {
    const list: SpotlightItem[] = [
      {
        id: 'nav-universe',
        group: isAr ? 'التجارب التفاعلية' : 'Interactive Worlds',
        title: isAr ? 'كون Family Apps التفاعلي' : 'Family Apps Universe',
        subtitle: isAr ? 'استكشاف جميع التطبيقات كعوالم رقمية مترابطة' : 'Explore every application inside the living universe',
        keywords: 'universe كون عالم استكشاف',
        icon: Compass,
        action: () => onNavigateRoute('universe'),
      },
      {
        id: 'nav-games',
        group: isAr ? 'التجارب التفاعلية' : 'Interactive Worlds',
        title: isAr ? 'صالة الألعاب المصغرة (2048، سرعة البديهة، XO، الثعبان)' : 'Interactive Arcade (2048, Reflex, XO, Snake)',
        subtitle: isAr ? '8 ألعاب تفاعلية مدمجة في المتصفح مع حفظ النقاط' : 'Eight playable browser mini-games with local scores',
        keywords: 'games arcade snake 2048 reflex tictactoe xo ثعبان لعب العاب سرعة',
        icon: Gamepad2,
        action: () => onNavigateRoute('games'),
      },
      {
        id: 'nav-compare',
        group: isAr ? 'التجارب التفاعلية' : 'Interactive Worlds',
        title: isAr ? 'مصفوفة مقارنة التطبيقات' : 'Product Comparison Matrix',
        subtitle: isAr ? 'مقارنة شاملة بين خصائص ومنصات التطبيقات' : 'Compare capabilities and platforms side-by-side',
        keywords: 'compare matrix مقارنة تطبيقات',
        icon: Layers,
        action: () => onNavigateRoute('compare'),
      },
      {
        id: 'nav-about',
        group: isAr ? 'الهوية والوثائق' : 'Identity & Legal',
        title: isAr ? 'عن منظومة Family Apps (تأسست يناير 2026)' : 'About the Ecosystem (Founded Jan 2026)',
        subtitle: isAr ? 'قصة التأسيس، الرؤية، وهندسة المنظومة' : 'Founder story, craft philosophy, and ecosystem architecture',
        keywords: 'about founder 2026 عن المنظومة المؤسس',
        icon: Info,
        action: () => onNavigateRoute('about'),
      },
      {
        id: 'nav-privacy',
        group: isAr ? 'الهوية والوثائق' : 'Identity & Legal',
        title: isAr ? 'الخصوصية والأمان' : 'Privacy & Security Center',
        subtitle: isAr ? 'معايير حماية البيانات وعدم التتبع' : 'Zero-telemetry standards and data protection charter',
        keywords: 'privacy security خصوصية امان',
        icon: ShieldCheck,
        action: () => onNavigateRoute('privacy'),
      },
      {
        id: 'nav-terms',
        group: isAr ? 'الهوية والوثائق' : 'Identity & Legal',
        title: isAr ? 'شروط الاستخدام' : 'Terms of Service',
        subtitle: isAr ? 'الضوابط الرسمية لاستخدام منتجات المنظومة' : 'Official usage framework across all Family Apps products',
        keywords: 'terms legal شروط الاستخدام',
        icon: FileText,
        action: () => onNavigateRoute('terms'),
      },
      {
        id: 'action-theme',
        group: isAr ? 'تخصيص فوري' : 'Instant Controls',
        title: sanctuaryMode
          ? isAr
            ? 'التبديل إلى الوضع النهاري الدافئ'
            : 'Switch to Warm Ivory Daylight'
          : isAr
          ? 'التبديل إلى الوضع الليلي الهادئ'
          : 'Switch to Night Sanctuary',
        subtitle: isAr ? 'تغيير إضاءة الواجهة فوراً' : 'Shift lighting across the entire ecosystem',
        keywords: 'theme dark light night day ثيم ليلي نهاري',
        icon: sanctuaryMode ? Sun : Moon,
        action: onToggleSanctuary,
      },
      {
        id: 'action-lang',
        group: isAr ? 'تخصيص فوري' : 'Instant Controls',
        title: isAr ? 'Switch Language to English' : 'التبديل إلى اللغة العربية',
        subtitle: isAr ? 'تغيير لغة الواجهة والاتجاه فوراً' : 'Switch interface language and RTL/LTR direction',
        keywords: 'language arabic english لغة عربي انجليزي',
        icon: Globe,
        action: onToggleLanguage,
      },
    ];

    applications.forEach((app) => {
      list.push({
        id: `app-inspect-${app.id}`,
        group: isAr ? 'تطبيقات المنظومة' : 'Applications',
        title: app.name[lang],
        subtitle: app.tagline[lang],
        keywords: `${app.name.ar} ${app.name.en} ${app.slug} ${app.category}`,
        icon: Sparkles,
        action: () => onInspectApp(app),
      });
      list.push({
        id: `app-theater-${app.id}`,
        group: isAr ? 'مسرح الإطلاق' : 'Launch Theater',
        title: isAr ? `مسرح العرض: ${app.name.ar}` : `Launch Theater: ${app.name.en}`,
        subtitle: isAr ? 'عرض سينمائي تفاعلي للمنتج' : 'Cinematic interactive product stage',
        keywords: `theater عرض مسرح ${app.name.ar} ${app.name.en}`,
        icon: Layers,
        action: () => onLaunchTheater(app),
      });
      list.push({
        id: `app-download-${app.id}`,
        group: isAr ? 'بوابة التنزيل الآمنة (45 ثانية)' : '45s Secure Download Portal',
        title: isAr ? `تنزيل: ${app.name.ar}` : `Download: ${app.name.en}`,
        subtitle: isAr ? 'بوابة التحقق الأمني 45 ثانية + لعبة الثعبان' : '45-second security verification gate + Snake',
        keywords: `download تحميل تنزيل ${app.name.ar} ${app.name.en}`,
        icon: Download,
        action: () => onNavigateToDownload(app),
      });
    });

    return list;
  }, [
    isAr,
    lang,
    sanctuaryMode,
    applications,
    onNavigateRoute,
    onToggleSanctuary,
    onToggleLanguage,
    onInspectApp,
    onLaunchTheater,
    onNavigateToDownload,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'البحث السريع في المنظومة' : 'Ecosystem Quick Command'}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/55 backdrop-blur-sm p-4 pt-16 sm:pt-24"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="w-full max-w-2xl overflow-hidden border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-text)] shadow-2xl"
          >
            {/* Search Bar */}
            <div className="flex items-center gap-3 border-b border-[var(--fa-border)] px-4 py-3.5">
              <Search size={18} className="text-[var(--fa-primary)] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'ابحث عن تطبيق، لعبة، صفحة تنزيل، أو إجراء سريع...'
                    : 'Search an app, game, download gate, or instant action...'
                }
                className="w-full bg-transparent text-sm text-[var(--fa-text)] placeholder:text-[var(--fa-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--fa-border)] text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer shrink-0"
              >
                <X size={15} />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--fa-muted)]">
                  {isAr ? 'لا توجد نتائج مطابقة لبحثك.' : 'No matching items found.'}
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'text-[var(--fa-text)] hover:bg-[var(--fa-bg-alt)]/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                            active
                              ? 'border-white/25 bg-white/10 text-[var(--fa-on-primary)]'
                              : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-primary)]'
                          }`}
                        >
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold truncate">
                            <span className="truncate">{item.title}</span>
                          </div>
                          <div
                            className={`text-xs truncate ${
                              active ? 'opacity-85' : 'text-[var(--fa-muted)]'
                            }`}
                          >
                            {item.group} · {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 opacity-75">
                        {isAr ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/50 px-4 py-2.5 text-[11px] text-[var(--fa-muted)]">
              <span>
                {isAr
                  ? 'استخدم الأسهم للتنقل و Enter للتنفيذ'
                  : 'Use ↑↓ arrows to navigate and Enter to open'}
              </span>
              <span className="font-mono tabular-nums">Ctrl / ⌘ + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
