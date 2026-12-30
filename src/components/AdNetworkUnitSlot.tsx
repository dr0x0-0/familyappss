import React, { useMemo } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import type { AdNetworkConfigDoc, AdUnitPosition } from '../types/adNetwork';
import {
  buildSandboxedAdIframeHtml,
  validateAffiliateUrl,
} from '../utils/adNetwork';
import { hasMarketingConsent, type ConsentCategories } from '../utils/legalConsent';

interface AdNetworkUnitSlotProps {
  lang: Language;
  position: AdUnitPosition;
  config: AdNetworkConfigDoc | null | undefined;
  consentCategories: ConsentCategories;
  onOpenConsent?: () => void;
}

/**
 * Genuine Ad Network Display Slot.
 * - Zero fake cards, zero hardcoded Amazon/Noon placeholders, zero fabricated campaigns.
 * - Renders NOTHING when global ads are disabled, marketing consent is required and withheld,
 *   or no real allowlisted Adsterra unit / disclosed affiliate link is active for this position.
 * - Every Adsterra script executes strictly inside a restricted iframe sandbox (no parent DOM,
 *   no cookies/localStorage, no top-navigation button hijacks).
 */
export const AdNetworkUnitSlot: React.FC<AdNetworkUnitSlotProps> = ({
  lang,
  position,
  config,
  consentCategories,
  onOpenConsent,
}) => {
  const isAr = lang === 'ar';

  const activeUnits = useMemo(() => {
    if (!config || !config.globalEnabled || config.provider !== 'adsterra') return [];
    if (config.requireMarketingConsent && !hasMarketingConsent(consentCategories)) return [];
    return config.units
      .filter((u) => u.enabled && u.position === position)
      .map((u) => ({ unit: u, srcDoc: buildSandboxedAdIframeHtml(u) }))
      .filter((entry): entry is { unit: typeof entry.unit; srcDoc: string } => Boolean(entry.srcDoc));
  }, [config, consentCategories, position]);

  const activeAffiliateLinks = useMemo(() => {
    if (!config || !config.globalEnabled) return [];
    return config.affiliateLinks.filter((link) => {
      if (!link.enabled || link.position !== position) return false;
      if (!validateAffiliateUrl(link.url).valid) return false;
      return Boolean((isAr ? link.labelAr : link.labelEn) || link.labelEn || link.labelAr);
    });
  }, [config, isAr, position]);

  if (activeUnits.length === 0 && activeAffiliateLinks.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={isAr ? 'إعلان خارجي' : 'External advertisement'}
      data-testid={`ad-network-slot-${position}`}
      className="mx-auto w-full max-w-[1200px] px-4 py-4 sm:px-6 lg:px-8 space-y-3"
    >
      {activeUnits.map(({ unit, srcDoc }) => {
        const isNative = unit.format === 'native_banner';
        const frameWidth = isNative ? '100%' : Math.min(1200, Math.max(50, unit.width || 300));
        const frameHeight = isNative ? 220 : Math.min(600, Math.max(50, unit.height || 250));

        return (
          <div
            key={unit.id}
            className="rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/80 px-3 py-2.5 sm:px-4"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fa-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={12} className="text-[var(--fa-primary)]" aria-hidden={true} />
                <span>
                  {isAr ? 'إعلان خارجي · Adsterra' : 'External Ad · Adsterra'}
                </span>
              </span>
              {onOpenConsent && (
                <button
                  type="button"
                  onClick={onOpenConsent}
                  className="text-[11px] font-medium hover:text-[var(--fa-primary)] transition-colors cursor-pointer"
                >
                  {isAr ? 'إدارة الموافقة' : 'Ad consent'}
                </button>
              )}
            </div>

            <div className="flex w-full justify-center overflow-x-auto">
              <iframe
                title={unit.label || `Adsterra placement ${unit.placementId || unit.id}`}
                srcDoc={srcDoc}
                sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                referrerPolicy="no-referrer"
                loading="lazy"
                width={isNative ? undefined : frameWidth}
                height={frameHeight}
                style={{
                  border: 0,
                  width: isNative ? '100%' : `${frameWidth}px`,
                  maxWidth: '100%',
                  height: `${frameHeight}px`,
                }}
              />
            </div>
          </div>
        );
      })}

      {activeAffiliateLinks.map((link) => {
        const label = isAr ? link.labelAr || link.labelEn : link.labelEn || link.labelAr;
        const disclosure = isAr
          ? link.disclosureAr || 'رابط تسويق بالعمولة مصرّح به'
          : link.disclosureEn || 'Disclosed affiliate link';

        return (
          <div
            key={link.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/85 px-4 py-3 text-xs"
          >
            <div className="min-w-0 space-y-0.5">
              <span className="block text-[11px] font-medium text-[var(--fa-muted)]">
                {disclosure}
                {link.programName ? ` · ${link.programName}` : ''}
              </span>
              <p className="font-semibold text-[var(--fa-text)] truncate">{label}</p>
            </div>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex min-h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 font-semibold text-[var(--fa-primary)] hover:border-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors whitespace-nowrap"
            >
              <span>{isAr ? 'فتح الرابط' : 'Open link'}</span>
              <ExternalLink size={12} aria-hidden={true} />
            </a>
          </div>
        );
      })}
    </section>
  );
};
