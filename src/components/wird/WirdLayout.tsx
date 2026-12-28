import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import {
  WIRD_FOOTER_LINKS,
  WIRD_PRIMARY_NAV,
  type WirdSubRoute,
} from '../../data/wirdHqData';
import { WirdBrandEmblem } from './WirdVisualSlots';

export function WirdLayout({
  activeRoute,
  lang,
  sanctuaryMode,
  onToggleLanguage,
  onToggleSanctuary,
  onNavigate,
  onBackToFamilyApps,
  reducedMotion,
  children,
}: {
  activeRoute: WirdSubRoute;
  lang: Language;
  sanctuaryMode: boolean;
  onToggleLanguage: () => void;
  onToggleSanctuary: () => void;
  onNavigate: (route: WirdSubRoute) => void;
  onBackToFamilyApps: () => void;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const isAr = lang === 'ar';
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close mobile menu on route change or Escape key
  useEffect(() => {
    setDrawerOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const handleNavClick = (route: WirdSubRoute) => {
    setDrawerOpen(false);
    onNavigate(route);
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="wird-hq min-h-screen flex flex-col transition-colors duration-300"
    >
      {/* Independent Upper-Floor Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--wird-border)] bg-[var(--wird-nav-glass)] backdrop-blur-md">
        <div className="mx-auto flex h-14 lg:h-16 max-w-6xl items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 lg:px-8">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex min-h-[44px] items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wird-gold)] rounded-lg"
          >
            <WirdBrandEmblem size={30} />
            <span className="text-base sm:text-lg font-bold tracking-tight text-[var(--wird-ink)]">
              {isAr ? 'WIRD | وِرد' : 'WIRD'}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label={isAr ? 'التنقل داخل وِرد' : 'WIRD navigation'}
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium"
          >
            {WIRD_PRIMARY_NAV.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] font-semibold'
                      : 'text-[var(--wird-muted)] hover:text-[var(--wird-ink)]'
                  }`}
                >
                  <span>{isAr ? item.labelAr : item.labelEn}</span>
                  {isActive && (
                    <motion.span
                      layoutId="wird-active-underline"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[var(--wird-emerald)] dark:bg-[var(--wird-gold)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Utility Zone */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToFamilyApps}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--wird-muted)] transition-colors hover:text-[var(--wird-ink)] hover:bg-[var(--wird-emerald-soft)] whitespace-nowrap shrink-0 cursor-pointer"
              title={isAr ? 'العودة إلى Family Apps' : 'Back to Family Apps'}
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Family Apps</span>
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
              className="inline-flex min-h-[44px] lg:min-h-[40px] items-center gap-1 rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-2.5 sm:px-3 text-xs font-semibold text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-border-gold)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{isAr ? 'EN' : 'AR'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSanctuary}
              aria-label={sanctuaryMode ? (isAr ? 'الوضع النهاري' : 'Light mode') : (isAr ? 'الوضع الليلي' : 'Dark mode')}
              className="inline-flex min-h-[44px] min-w-[44px] lg:min-h-[40px] lg:min-w-[40px] items-center justify-center rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-border-gold)] shrink-0 cursor-pointer"
            >
              {sanctuaryMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label={isAr ? 'القائمة' : 'Menu'}
              aria-expanded={drawerOpen}
              className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] text-[var(--wird-ink)] shrink-0 cursor-pointer"
            >
              {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] lg:hidden"
            />
            <motion.aside
              initial={reducedMotion ? false : { x: isAr ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isAr ? '100%' : '-100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              aria-label={isAr ? 'قائمة وِرد' : 'WIRD menu'}
              className={`fixed top-0 bottom-0 z-50 w-[min(320px,86vw)] border-[var(--wird-border)] bg-[var(--wird-bg)] p-5 pb-safe flex flex-col lg:hidden ${
                isAr ? 'right-0 border-l' : 'left-0 border-r'
              }`}
            >
              <div className="flex items-center justify-between border-b border-[var(--wird-border)] pb-4">
                <div className="flex items-center gap-2.5">
                  <WirdBrandEmblem size={32} />
                  <span className="text-base font-bold text-[var(--wird-ink)]">
                    {isAr ? 'WIRD | وِرد' : 'WIRD'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--wird-border)] text-[var(--wird-ink)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex-1 overflow-y-auto space-y-6">
                {WIRD_FOOTER_LINKS.map((group) => (
                  <div key={group.groupEn} className="space-y-1.5">
                    <p className="px-3 text-xs font-semibold text-[var(--wird-muted)]">
                      {isAr ? group.groupAr : group.groupEn}
                    </p>
                    <div className="flex flex-col">
                      {group.items.map((item) => {
                        const isActive = activeRoute === item.route;
                        return (
                          <button
                            key={item.route}
                            type="button"
                            onClick={() => handleNavClick(item.route)}
                            className={`flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium transition-colors text-start cursor-pointer ${
                              isActive
                                ? 'bg-[var(--wird-emerald-soft)] text-[var(--wird-emerald)] dark:text-[var(--wird-gold)] font-semibold'
                                : 'text-[var(--wird-ink)] hover:bg-[var(--wird-emerald-soft)]'
                            }`}
                          >
                            {isAr ? item.labelAr : item.labelEn}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-[var(--wird-border)] pt-4">
                <button
                  type="button"
                  onClick={onBackToFamilyApps}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--wird-border)] text-xs font-semibold text-[var(--wird-muted)] hover:text-[var(--wird-ink)] cursor-pointer"
                >
                  <BackIcon className="h-3.5 w-3.5" />
                  <span>{isAr ? 'العودة إلى موقع Family Apps' : 'Return to Family Apps'}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content with Smooth Route Transition */}
      <main id="wird-main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRoute}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Dedicated WIRD Footer */}
      <footer className="border-t border-[var(--wird-border)] bg-[var(--wird-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 pb-safe">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="space-y-4 md:col-span-5">
              <div className="flex items-center gap-3">
                <WirdBrandEmblem size={36} />
                <div>
                  <p className="text-base sm:text-lg font-bold text-[var(--wird-ink)] leading-tight">
                    WIRD | وِرد
                  </p>
                  <p className="text-xs font-medium text-[var(--wird-gold)]">
                    By Family Apps
                  </p>
                </div>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[var(--wird-muted)]">
                {isAr
                  ? 'المقر الرقمي الرسمي لتطبيق وِرد — مساحة هادئة تجمع القرآن الكريم والأذكار ومواقيت الصلاة والعبادات اليومية في تجربة رقمية متزنة.'
                  : 'The official digital headquarters for WIRD — uniting Quran, daily remembrance, prayer times, and worship tools in a serene experience.'}
              </p>
              <button
                type="button"
                onClick={onBackToFamilyApps}
                className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-lg border border-[var(--wird-border)] bg-[var(--wird-surface-elevated)] px-4 text-xs font-semibold text-[var(--wird-ink)] transition-colors hover:border-[var(--wird-border-gold)] cursor-pointer"
              >
                <BackIcon className="h-3.5 w-3.5" />
                <span>{isAr ? 'العودة إلى Family Apps' : 'Back to Family Apps'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6 md:col-span-7">
              {WIRD_FOOTER_LINKS.map((group) => (
                <div key={group.groupEn} className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[var(--wird-ink)]">
                    {isAr ? group.groupAr : group.groupEn}
                  </h3>
                  <ul className="space-y-0.5 text-sm">
                    {group.items.map((item) => (
                      <li key={item.route}>
                        <button
                          type="button"
                          onClick={() => handleNavClick(item.route)}
                          className={`inline-flex min-h-[40px] sm:min-h-[34px] items-center transition-colors cursor-pointer text-start ${
                            activeRoute === item.route
                              ? 'font-semibold text-[var(--wird-emerald)] dark:text-[var(--wird-gold)]'
                              : 'text-[var(--wird-muted)] hover:text-[var(--wird-ink)]'
                          }`}
                        >
                          {isAr ? item.labelAr : item.labelEn}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 sm:mt-10 flex flex-col gap-2 border-t border-[var(--wird-border)] pt-5 sm:pt-6 text-xs text-[var(--wird-muted)] sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium text-[var(--wird-ink)]">
              WIRD | وِرد · By Family Apps
            </p>
            <p>Developed by Mohammed Elsir</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
