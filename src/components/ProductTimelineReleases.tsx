import React, { useEffect, useState } from 'react';
import { Calendar, FileText, PackageCheck } from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { SiteArticleItem } from '../types/cms';
import { ECOSYSTEM_TIMELINE_MILESTONES, getAppTimelineMilestones } from '../data/universeData';
import { fetchAllArticles } from '../services/cmsService';
import { getCopy } from '../data/translations';
import { AppMediaGallery } from './AppMediaGallery';

interface ProductTimelineReleasesProps {
  lang: Language;
  app?: ApplicationItem;
  showCmsReleases?: boolean;
}

export const ProductTimelineReleases: React.FC<ProductTimelineReleasesProps> = ({
  lang,
  app,
  showCmsReleases = true,
}) => {
  const t = getCopy(lang);
  const milestones = app ? getAppTimelineMilestones(app) : ECOSYSTEM_TIMELINE_MILESTONES;

  const [articles, setArticles] = useState<SiteArticleItem[]>([]);

  useEffect(() => {
    if (!showCmsReleases) return;
    let active = true;
    void fetchAllArticles()
      .then((list) => {
        if (!active) return;
        const published = list.filter((art) => art.published);
        const filtered = app
          ? published.filter(
              (art) =>
                art.appId === app.id ||
                art.appId === app.slug ||
                art.slug.toLowerCase().includes(app.slug.toLowerCase()) ||
                art.titleEn.toLowerCase().includes(app.name.en.toLowerCase()) ||
                art.titleAr.includes(app.name.ar)
            )
          : published;
        setArticles(filtered);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [app, showCmsReleases]);

  return (
    <div data-testid="timeline-releases-section" className="space-y-8">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
          {t.timeline.kicker}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold">
          {t.timeline.title}
        </h2>
        <p className="text-sm text-[var(--fa-muted)]">{t.timeline.subtitle}</p>
      </div>

      {/* Structured Factual Milestone Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {milestones.map((ms, idx) => (
          <div
            key={ms.id}
            style={{ borderRadius: 'var(--fa-radius)' }}
            className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 space-y-2.5 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--fa-accent)]">
                  <Calendar size={13} />
                  <span>{ms.dateLabel[lang]}</span>
                </span>
                <span className="tabular-nums font-semibold text-[var(--fa-muted)]">
                  0{idx + 1}
                </span>
              </div>
              <h3 className="font-display text-base font-semibold text-[var(--fa-text)]">
                {ms.title[lang]}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                {ms.summary[lang]}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Verified Release Archive / Published Admin Articles */}
      {showCmsReleases && (
        <div
          style={{ borderRadius: 'var(--fa-radius)' }}
          className="border border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/70 p-6 space-y-4"
        >
          {articles.length === 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] text-[var(--fa-accent)]">
                <PackageCheck size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-semibold text-[var(--fa-text)]">
                  {t.timeline.emptyReleasesTitle}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--fa-muted)]">
                  {t.timeline.emptyReleasesBody}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-primary)] uppercase">
                <FileText size={14} />
                <span>{t.timeline.cmsArticlesTitle}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {articles.slice(0, 6).map((art) => (
                  <article
                    key={art.id}
                    className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 space-y-3"
                  >
                    {art.coverImageUrl && (
                      <img
                        src={art.coverImageUrl}
                        alt=""
                        className="w-full h-40 object-cover rounded-lg border border-[var(--fa-border)]"
                        loading="lazy"
                      />
                    )}
                    <h4 className="font-display text-base font-semibold text-[var(--fa-text)]">
                      {lang === 'ar' ? art.titleAr || art.titleEn : art.titleEn || art.titleAr}
                    </h4>
                    <p className="text-xs leading-relaxed text-[var(--fa-muted)] whitespace-pre-wrap">
                      {lang === 'ar'
                        ? art.contentAr || art.excerptAr || art.contentEn || art.excerptEn
                        : art.contentEn || art.excerptEn || art.contentAr || art.excerptAr}
                    </p>
                    <AppMediaGallery
                      lang={lang}
                      compact
                      images={art.mediaImages}
                      videos={art.mediaVideos}
                    />
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
