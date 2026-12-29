import React from 'react';
import { Palette } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useResolvedCopy } from '../context/SiteLiveContentContext';
import { GeometricLogo } from './GeometricLogo';
import type { LegalTopic } from './LegalModal';
import { LEGAL_CONTACT_EMAIL } from '../utils/legalConsent';

interface FooterProps {
  lang: Language;
  sanctuaryMode: boolean;
  onToggleLanguage: () => void;
  onToggleSanctuary: () => void;
  onOpenStudio: () => void;
  isOwner?: boolean;
  onOpenLegal: (topic: LegalTopic) => void;
  onOpenConsent?: () => void;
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
  onOpenConsent,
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
    <footer className="bg-[var(--fa-footer-bg)] text-[var(--fa-footer-text)] transition-colors duration-200">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16 pb-safe space-y-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-3.5">
              <GeometricLogo
                size={68}
                variant="wordmark"
                darkSurface
                animateLogo
                label={t.logoPlaceholderNote}
              />
              <div className="space-y-1">
                <span className="font-display text-lg font-semibold text-[var(--fa-footer-text)] block leading-tight">
                  {t.brandName}
                </span>
                <p className="text-xs text-[var(--fa-accent)]">{t.logoPlaceholderNote}</p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed opacity-80">{t.footer.tagline}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-7">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--fa-accent)]">
                {t.footer.linksHeading}
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <a
                    href="#top"
                    onClick={(e) => handleLink(e, '#top')}
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity"
                  >
                    {t.nav.home}
                  </a>
                </li>
                <li>
                  <a
                    href="#applications"
                    onClick={(e) => handleLink(e, '#applications')}
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity"
                  >
                    {t.nav.applications}
                  </a>
                </li>
                <li>
                  <a
                    href="#standards"
                    onClick={(e) => handleLink(e, '#standards')}
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity"
                  >
                    {lang === 'ar' ? 'المعايير' : 'Standards'}
                  </a>
                </li>
                <li>
                  <a
                    href="#ecosystem"
                    onClick={(e) => handleLink(e, '#ecosystem')}
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity"
                  >
                    {t.nav.ecosystem}
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    onClick={(e) => handleLink(e, '#contact')}
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity"
                  >
                    {t.nav.contact}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--fa-accent)]">
                {t.footer.legalHeading}
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateSection) onNavigateSection('#/about');
                      else onOpenLegal('about');
                    }}
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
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
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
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
                    className="inline-flex min-h-[36px] items-center opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    {t.footer.terms}
                  </button>
                </li>
                {onOpenConsent && (
                  <li>
                    <button
                      type="button"
                      data-testid="footer-consent-btn"
                      onClick={onOpenConsent}
                      className="inline-flex min-h-[36px] items-center text-[var(--fa-accent)] opacity-90 hover:opacity-100 hover:underline transition-opacity cursor-pointer"
                    >
                      {lang === 'ar' ? 'إدارة الموافقة والخصوصية' : 'Consent Preferences'}
                    </button>
                  </li>
                )}
                <li>
                  <a
                    href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                    dir="ltr"
                    className="inline-flex min-h-[36px] items-center text-xs opacity-80 hover:opacity-100 hover:underline transition-opacity break-all"
                  >
                    {LEGAL_CONTACT_EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
          <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--fa-accent)] px-4 text-xs font-semibold text-[var(--fa-on-accent)] cursor-pointer hover:opacity-90 transition-opacity"
              >
                <Palette size={13} aria-hidden="true" />
                <span>{t.hero.studioCta}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSanctuary}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-white/25 px-4 text-xs font-medium hover:border-[var(--fa-accent)] transition-colors cursor-pointer"
            >
              {sanctuaryMode ? t.nav.themeToDay : t.nav.themeToNight}
            </button>

            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-white/25 px-4 text-xs font-medium hover:border-[var(--fa-accent)] transition-colors cursor-pointer"
            >
              {t.nav.langSwitch}
            </button>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-0.5 text-xs">
            <p dir="ltr" className="opacity-80">
              {t.footer.copyright}
            </p>
            <p dir="ltr" className="text-[11px] opacity-55">
              {lang === 'ar' ? 'تطوير: Mohammed Elsir' : 'Developed by Mohammed Elsir'}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
