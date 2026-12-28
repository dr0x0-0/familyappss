import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Scale } from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import { getCopy } from '../data/translations';
import { AppIcon } from './AppIcon';

interface ProductComparisonProps {
  lang: Language;
  applications: ApplicationItem[];
  onInspectApp: (app: ApplicationItem) => void;
  onLaunchTheater: (app: ApplicationItem) => void;
  onBackHome?: () => void;
  isStandalonePage?: boolean;
}

export const ProductComparison: React.FC<ProductComparisonProps> = ({
  lang,
  applications,
  onInspectApp,
  onLaunchTheater,
  onBackHome,
  isStandalonePage = false,
}) => {
  const t = getCopy(lang);
  const isRtl = lang === 'ar';

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    applications.slice(0, 3).map((a) => a.id)
  );

  const selectedApps = useMemo(
    () => applications.filter((a) => selectedIds.includes(a.id)),
    [applications, selectedIds]
  );

  const toggleSelect = (appId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(appId)) {
        if (prev.length <= 2) return prev; // Keep at least 2 items for meaningful comparison
        return prev.filter((id) => id !== appId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), appId];
      }
      return [...prev, appId];
    });
  };

  return (
    <section
      id="compare"
      data-testid="product-comparison-section"
      className={`border-b border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-text)] ${
        isStandalonePage ? 'min-h-[calc(100vh-4rem)] py-10 sm:py-16' : 'py-16 lg:py-24'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
              {t.compare.kicker}
            </p>
            <h2
              className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {t.compare.title}
            </h2>
            <p className="text-sm sm:text-base text-[var(--fa-muted)]">{t.compare.subtitle}</p>
          </div>

          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-accent)] cursor-pointer"
            >
              {isRtl ? <ArrowRight size={14} /> : <ArrowLeft size={14} />}
              <span>{t.universe.backHomeBtn}</span>
            </button>
          )}
        </div>

        {/* Multi-Select Product Toggle Bar */}
        <div
          style={{ borderRadius: 'var(--fa-radius)' }}
          className="border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/75 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-semibold text-[var(--fa-text)]">
              <Scale size={14} className="text-[var(--fa-accent)]" />
              <span>{t.compare.selectPrompt}</span>
            </span>
            {selectedIds.length >= 4 && (
              <span className="text-[var(--fa-muted)]">{t.compare.maxSelectedNote}</span>
            )}
          </div>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-0.5 sm:pb-0">
            {applications.map((item) => {
              const active = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`compare-toggle-${item.slug}`}
                  onClick={() => toggleSelect(item.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                      : 'border-[var(--fa-border)] bg-[var(--fa-surface)] text-[var(--fa-text)] hover:border-[var(--fa-accent)]'
                  }`}
                >
                  <AppIcon app={item} size={20} />
                  <span>{item.name[lang]}</span>
                  {active && <Check size={13} />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Stacked Comparison Cards (< md) */}
        <div className="space-y-4 md:hidden">
          {selectedApps.map((app) => (
            <div
              key={app.id}
              className="rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] p-4 space-y-4"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[var(--fa-border)] pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AppIcon app={app} size={36} />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onInspectApp(app)}
                      className="font-display text-base font-semibold text-[var(--fa-text)] text-start block truncate"
                    >
                      {app.name[lang]}
                    </button>
                    <p className="text-[11px] font-medium text-[var(--fa-accent)]">
                      {t.catalog.categoryLabels[app.category]}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-[var(--fa-primary)] shrink-0">
                  {t.catalog.statusLabels[app.status]}
                </span>
              </div>

              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="font-semibold text-[var(--fa-muted)] mb-0.5">{t.compare.fields.purpose}</dt>
                  <dd className="leading-relaxed text-[var(--fa-text)]">{app.tagline[lang]}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--fa-muted)] mb-0.5">{t.compare.fields.audience}</dt>
                  <dd className="leading-relaxed text-[var(--fa-muted)]">
                    {app.intendedAudience?.[lang] || t.catalog.categoryLabels[app.category]}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--fa-muted)] mb-1">{t.compare.fields.features}</dt>
                  <dd>
                    <ul className="space-y-1">
                      {app.features[lang].map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 text-[var(--fa-text)]">
                          <span className="text-[var(--fa-accent)] font-bold">·</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div className="flex flex-wrap justify-between gap-3 border-t border-[var(--fa-border)] pt-3">
                  <div>
                    <dt className="font-semibold text-[var(--fa-muted)]">{t.compare.fields.platforms}</dt>
                    <dd className="font-medium text-[var(--fa-text)]">
                      {app.platforms.map((p) => t.catalog.platformLabels[p]).join(' · ')}
                    </dd>
                  </div>
                  <div className="text-end">
                    <dt className="font-semibold text-[var(--fa-muted)]">{t.compare.fields.version}</dt>
                    <dd className="text-[var(--fa-text)]">{app.versionLabel || t.compare.unversioned}</dd>
                  </div>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => onInspectApp(app)}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-primary)] cursor-pointer"
              >
                {t.catalog.inspectBtn}
              </button>
            </div>
          ))}
        </div>

        {/* Desktop Side-by-Side Comparison Matrix (md+) */}
        <div
          style={{ borderRadius: 'var(--fa-radius)' }}
          className="hidden md:block overflow-x-auto border border-[var(--fa-border-strong)] bg-[var(--fa-surface)]"
        >
          <table className="w-full min-w-[680px] border-collapse text-start text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/60">
                <th className="w-44 p-4 text-start font-display font-semibold text-[var(--fa-muted)]">
                  {t.universe.compareBtn}
                </th>
                {selectedApps.map((app) => (
                  <th key={app.id} className="p-4 text-start align-top">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <AppIcon app={app} size={36} />
                        <div>
                          <button
                            type="button"
                            onClick={() => onInspectApp(app)}
                            className="font-display text-base font-semibold text-[var(--fa-text)] hover:text-[var(--fa-primary)] text-start cursor-pointer"
                          >
                            {app.name[lang]}
                          </button>
                          <p className="text-[11px] font-normal text-[var(--fa-accent)]">
                            {t.catalog.categoryLabels[app.category]}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchTheater(app)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--fa-primary)] hover:bg-[var(--fa-primary)] hover:text-[var(--fa-on-primary)] transition-colors cursor-pointer"
                      >
                        <Check size={12} />
                        <span>{t.universe.inspector.launchTheaterBtn}</span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--fa-border)]">
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">{t.compare.fields.purpose}</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top leading-relaxed">
                    {app.tagline[lang]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">{t.compare.fields.category}</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top font-medium text-[var(--fa-primary)]">
                    {t.catalog.categoryLabels[app.category]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">
                  {t.compare.fields.availability}
                </td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top font-semibold text-[var(--fa-accent)]">
                    {t.catalog.statusLabels[app.status]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">{t.compare.fields.audience}</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top text-xs leading-relaxed text-[var(--fa-muted)]">
                    {app.intendedAudience?.[lang] || t.catalog.categoryLabels[app.category]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">{t.compare.fields.features}</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top">
                    <ul className="space-y-1.5 text-xs">
                      {app.features[lang].map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-[var(--fa-accent)] font-bold">·</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">{t.compare.fields.platforms}</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top text-xs font-medium">
                    {app.platforms.map((p) => t.catalog.platformLabels[p]).join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[var(--fa-muted)]">{t.compare.fields.version}</td>
                {selectedApps.map((app) => (
                  <td key={app.id} className="p-4 align-top text-xs text-[var(--fa-muted)]">
                    {app.versionLabel || t.compare.unversioned}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
