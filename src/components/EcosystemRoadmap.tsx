import React from 'react';
import { motion } from 'motion/react';
import type { Language } from '../types/ecosystem';
import { useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';
import { SITE_BACKGROUNDS } from '../data/brandBackgrounds';

interface EcosystemRoadmapProps {
  lang: Language;
}

export const EcosystemRoadmap: React.FC<EcosystemRoadmapProps> = ({ lang }) => {
  const isRtl = lang === 'ar';
  const overrides = useSiteOverrides();
  const kickerText = pickBilingualOverride(
    lang,
    overrides?.sectionsMeta.roadmapKickerEn,
    overrides?.sectionsMeta.roadmapKickerAr,
    isRtl ? 'المسار الزمني وخطة التطوير' : 'Ecosystem Roadmap & Milestones'
  );
  const titleText = pickBilingualOverride(
    lang,
    overrides?.sectionsMeta.roadmapTitleEn,
    overrides?.sectionsMeta.roadmapTitleAr,
    isRtl ? 'رحلة نمو وتطور منظومة Family Apps' : 'The Growth & Evolution Journey'
  );
  const subtitleText = pickBilingualOverride(
    lang,
    overrides?.sectionsMeta.roadmapSubtitleEn,
    overrides?.sectionsMeta.roadmapSubtitleAr,
    isRtl
      ? 'مراحل مدروسة من التأسيس في يناير 2026 وحتى التوسعات المستقبلية للمنظومة.'
      : 'Measured milestones from the January 2026 founding through future ecosystem expansions.'
  );

  const milestones = [
    {
      index: '01',
      phase: isRtl ? 'يناير 2026' : 'January 2026',
      title: isRtl ? 'تأسيس منظومة Family Apps' : 'Founding of Family Apps',
      description: isRtl
        ? 'بداية الرؤية العامة لتأسيس كيان رقمي مستقل يجمع التطبيقات والخدمات تحت هوية واحدة.'
        : 'Inception of an independent digital ecosystem uniting focused applications under one shared identity.',
      status: 'completed',
    },
    {
      index: '02',
      phase: isRtl ? 'خلال 2026' : 'Throughout 2026',
      title: isRtl ? 'تنوع التطبيقات وبناء المشاريع' : 'Product Diversity & Craft',
      description: isRtl
        ? 'تطوير وِرد V2 وتحدي الأحرف وتعبيري وFamily App وMy Stories وFLASH والحاسب الحديث ودارنا AI.'
        : 'Developing WIRD V2, Letters Challenge, Ta’beeri, Family App, My Stories, FLASH, Modern Calculator, and Darna AI.',
      status: 'completed',
    },
    {
      index: '03',
      phase: isRtl ? 'أكتوبر – نوفمبر 2026' : 'Oct – Nov 2026',
      title: isRtl ? 'المركز الرقمي وإطلاق جرعة تحفيز' : 'Official Hub & Motivation Release',
      description: isRtl
        ? 'توثيق الموقع الرسمي للمنظومة في أكتوبر، ثم وصول تطبيق جرعة تحفيز إلى مرحلة النشر في 14 نوفمبر 2026.'
        : 'Launching the official website in October followed by the live release of Dose of Motivation on November 14, 2026.',
      status: 'completed',
    },
    {
      index: '04',
      phase: isRtl ? 'ديسمبر 2026 وما بعده' : 'Dec 2026 & Horizon',
      title: isRtl ? 'إصدار وِرد 4.0 وتحديث الهوية' : 'WIRD v4.0 & Identity Refresh',
      description: isRtl
        ? 'إطلاق تحديث وِرد 4.0 ومعرضه الرسمي (21 شاشة)، وتجديد واجهة Family Apps مع مواصلة تطوير مشاريع جديدة.'
        : 'Launching WIRD v4.0 with its 21-screen gallery, refreshing the Family Apps hub, and advancing upcoming releases.',
      status: 'upcoming',
    },
  ];

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-8 lg:px-12 bg-[var(--fa-bg)] border-b border-[var(--fa-border)] text-[var(--fa-text)]">
      {/* Standalone Global Horizon & Skyline Backdrop */}
      <img
        src={SITE_BACKGROUNDS.globalHorizonSkyline.src}
        alt=""
        aria-hidden="true"
        width={SITE_BACKGROUNDS.globalHorizonSkyline.width}
        height={SITE_BACKGROUNDS.globalHorizonSkyline.height}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-44 dark:opacity-26 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--fa-bg)]/92 via-[var(--fa-bg)]/74 to-[var(--fa-bg)]/92"
      />
      <div className="relative z-10 mx-auto max-w-[1360px] space-y-14">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-[var(--fa-accent)]">{kickerText}</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            {titleText}
          </h2>
          <p className="text-[15px] text-[var(--fa-text)]/80 leading-relaxed">{subtitleText}</p>
        </div>

        {/* Continuous Horizontal Chronology Rail with Frosted Milestone Panels */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 border-t border-[var(--fa-border)] pt-10">
          {milestones.map((m, index) => {
            const isCompleted = m.status === 'completed';
            return (
              <motion.article
                key={m.index}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                className="relative flex flex-col justify-between gap-6 rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)]/80 backdrop-blur-[12px] p-5 sm:p-6 shadow-[0_10px_28px_-20px_rgba(11,40,29,0.20)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-3xl font-semibold tabular-nums text-[var(--fa-accent)]">
                      {m.index}
                    </span>
                    <span className="text-xs font-medium text-[var(--fa-muted)] tabular-nums">
                      {m.phase}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold leading-snug text-[var(--fa-text)]">
                    {m.title}
                  </h3>

                  <p className="text-sm text-[var(--fa-muted)] leading-[1.8]">{m.description}</p>
                </div>

                <div className="pt-4 border-t border-[var(--fa-border)] flex items-center justify-between text-xs">
                  <span className={isCompleted ? 'font-semibold text-[var(--fa-primary)]' : 'text-[var(--fa-muted)]'}>
                    {isCompleted
                      ? isRtl
                        ? 'مكتمل'
                        : 'Completed'
                      : isRtl
                      ? 'قيد التطوير'
                      : 'In Progress'}
                  </span>
                  <span className="tabular-nums text-[var(--fa-muted)]">2026</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
