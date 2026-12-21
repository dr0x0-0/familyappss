import React from 'react';
import { Palette } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { GeometricLogo } from './GeometricLogo';
import { PWAInstallButton } from './PWAInstallButton';
import type { LegalTopic } from './LegalModal';

interface FooterProps {
  lang: Language;
  sanctuaryMode: boolean;
  onToggleLanguage: () => void;
  onToggleSanctuary: () => void;
  onOpenStudio: () => void;
  isOwner?: boolean;
  onOpenLegal: (topic: LegalTopic) => void;
  onNavigateSection?: (href: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  sanctuaryMode,
  onToggleLanguage,
  onToggleSanctuary,
  onOpenStudio,
  isOwner = false,
  onOpenLegal,
  onNavigateSection,
}) => {
  const t = useResolvedCopy(lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(href);
    }
  };

  return (
    <footer className="bg-[var(--fa-footer-bg)] text-[var(--fa-footer-text)] transition-colors duration-300">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Identity */}
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-3">
              <GeometricLogo
                size={30}
                darkSurface
                animateLogo
                label={t.logoPlaceholderNote}
              />
              <span className="font-display text-lg font-semibold text-[var(--fa-footer-text)]">
                {t.brandName}
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed opacity-85">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-[var(--fa-accent)]">
              {t.logoPlaceholderNote}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
              {t.footer.linksHeading}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#top" onClick={(e) => handleLink(e, '#top')} className="opacity-85 hover:opacity-100 transition-opacity">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#explore" onClick={(e) => handleLink(e, '#explore')} className="opacity-85 hover:opacity-100 transition-opacity">
                  {t.nav.explore}
                </a>
              </li>
              <li>
                <a href="#applications" onClick={(e) => handleLink(e, '#applications')} className="opacity-85 hover:opacity-100 transition-opacity">
                  {t.nav.applications}
                </a>
              </li>
              <li>
                <a href="#games" onClick={(e) => handleLink(e, '#games')} className="opacity-85 hover:opacity-100 transition-opacity">
                  {t.nav.games}
                </a>
              </li>
              <li>
                <a href="#ecosystem" onClick={(e) => handleLink(e, '#ecosystem')} className="opacity-85 hover:opacity-100 transition-opacity">
                  {t.nav.ecosystem}
                </a>
              </li>
              <li>
                <a href="#contact" onClick={(e) => handleLink(e, '#contact')} className="opacity-85 hover:opacity-100 transition-opacity">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          {/* Legal, Theme, Studio & Language */}
          <div className="space-y-3 md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
              {t.footer.legalHeading}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateSection) onNavigateSection('#/about');
                    else onOpenLegal('about');
                  }}
                  className="opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {t.footer.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateSection) onNavigateSection('#/privacy');
                    else onOpenLegal('privacy');
                  }}
                  className="opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateSection) onNavigateSection('#/terms');
                    else onOpenLegal('terms');
                  }}
                  className="opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {t.footer.terms}
                </button>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {isOwner && (
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--fa-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fa-on-accent)] cursor-pointer"
                >
                  <Palette size={13} aria-hidden="true" />
                  <span>{t.hero.studioCta}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleSanctuary}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-current/30 px-3.5 py-1.5 text-xs font-semibold hover:opacity-80 cursor-pointer"
              >
                {sanctuaryMode ? t.nav.themeToDay : t.nav.themeToNight}
              </button>

              <button
                type="button"
                onClick={onToggleLanguage}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-current/25 px-3.5 py-1.5 text-xs font-semibold hover:opacity-80 cursor-pointer"
              >
                {t.nav.langSwitch}
              </button>

              <PWAInstallButton lang={lang} variant="footer" />
            </div>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="mt-12 flex flex-col gap-2 border-t border-current/15 pt-6 text-xs opacity-80 sm:flex-row sm:items-center sm:justify-between">
          <p dir="ltr">{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
};
