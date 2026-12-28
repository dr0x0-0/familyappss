import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { GeometricLogo } from './GeometricLogo';

interface TopNavProps {
  lang: Language;
  onToggleLanguage: () => void;
  sanctuaryMode: boolean;
  onToggleSanctuary: () => void;
  animateLogo?: boolean;
  onNavigateSection?: (href: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  lang,
  onToggleLanguage,
  sanctuaryMode,
  onToggleSanctuary,
  animateLogo = true,
  onNavigateSection,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const lastLogoClickRef = useRef(0);
  const t = useResolvedCopy(lang);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { href: '#top', label: t.nav.home },
    { href: '#applications', label: t.nav.applications },
    { href: '#/about', label: lang === 'ar' ? 'عن المنصة' : 'About' },
    { href: '#/privacy', label: lang === 'ar' ? 'الخصوصية' : 'Privacy' },
    { href: '#contact', label: t.nav.contact },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now();
    if (now - lastLogoClickRef.current > 3000) {
      setLogoClicks(1);
    } else {
      const next = logoClicks + 1;
      setLogoClicks(next);
      if (next >= 7) {
        e.preventDefault();
        window.location.search = '?portal=owner';
        return;
      }
    }
    lastLogoClickRef.current = now;
    handleNavClick(e, '#top');
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--fa-border)] bg-[var(--fa-surface-glass)] text-[var(--fa-text)] transition-colors duration-300"
      style={{ backdropFilter: 'blur(var(--fa-blur, 8px))' }}
    >
      <div className="mx-auto flex h-14 md:h-16 max-w-[1200px] items-center justify-between gap-2 sm:gap-6 px-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark + Geometric F Mark */}
        <a
          href="#top"
          onClick={handleBrandClick}
          className="flex min-h-[44px] items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--fa-text)] cursor-pointer select-none"
          aria-label={t.brandName}
          title={t.brandName}
        >
          <GeometricLogo
            size={26}
            darkSurface={sanctuaryMode}
            animateLogo={animateLogo}
            label={t.logoPlaceholderNote}
          />
          <span>{t.brandName}</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="whitespace-nowrap shrink-0 py-1 border-b border-transparent text-[var(--fa-text)]/80 hover:text-[var(--fa-primary)] hover:border-[var(--fa-primary)] transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle + Language Switcher + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            data-testid="theme-toggle-nav"
            onClick={onToggleSanctuary}
            whileTap={{ scale: 0.94 }}
            aria-pressed={sanctuaryMode}
            aria-label={sanctuaryMode ? t.nav.themeToDay : t.nav.themeToNight}
            title={sanctuaryMode ? t.nav.themeToDay : t.nav.themeToNight}
            className="inline-flex min-h-[44px] min-w-[44px] md:min-h-[40px] md:min-w-[40px] items-center justify-center rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)] text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors duration-150 cursor-pointer shrink-0"
          >
            {sanctuaryMode ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </motion.button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onToggleLanguage();
            }}
            aria-label={t.nav.langSwitchAria}
            className="min-h-[44px] md:min-h-[40px] px-3 sm:px-4 text-xs font-semibold rounded-lg border border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.langSwitch}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg border border-[var(--fa-border)] text-[var(--fa-text)] hover:bg-[var(--fa-bg-alt)] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile navigation'}
            className="md:hidden overflow-hidden border-t border-[var(--fa-border)] bg-[var(--fa-surface)] px-3.5 py-2.5 text-[var(--fa-text)]"
          >
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="flex items-center min-h-[46px] px-3.5 rounded-lg text-sm font-medium text-[var(--fa-text)] hover:bg-[var(--fa-bg-alt)] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
