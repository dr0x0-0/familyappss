import React from 'react';
import { motion } from 'motion/react';
import { CalendarCheck, Layers, Target } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';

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
      icon: Layers,
    },
    {
      index: '02',
      phase: isRtl ? 'خلال 2026' : 'Throughout 2026',
      title: isRtl ? 'تنوع التطبيقات وبناء المشاريع' : 'Product Diversity & Craft',
      description: isRtl
        ? 'تطوير وِرد V2 وتحدي الأحرف وتعبيري وFamily App وMy Stories وFLASH والحاسب الحديث ودارنا AI.'
        : 'Developing WIRD V2, Letters Challenge, Ta’beeri, Family App, My Stories, FLASH, Modern Calculator, and Darna AI.',
      status: 'completed',
      icon: Layers,
    },
    {
      index: '03',
      phase: isRtl ? 'أكتوبر – نوفمبر 2026' : 'Oct – Nov 2026',
      title: isRtl ? 'المركز الرقمي وإطلاق جرعة تحفيز' : 'Official Hub & Motivation Release',
      description: isRtl
        ? 'توثيق الموقع الرسمي للمنظومة في أكتوبر، ثم وصول تطبيق جرعة تحفيز إلى مرحلة النشر في 14 نوفمبر 2026.'
        : 'Launching the official website in October followed by the live release of Dose of Motivation on November 14, 2026.',
      status: 'completed',
      icon: CalendarCheck,
    },
    {
      index: '04',
      phase: isRtl ? 'ديسمبر 2026 وما بعده' : 'Dec 2026 & Horizon',
      title: isRtl ? 'تطوير الهوية والتوسع المستقبلي' : 'Identity Evolution & Expansion',
      description: isRtl
        ? 'تحديث التجربة الرقمية للموقع والمنتجات، ومواصلة دراسة وتطوير مشاريع جديدة.'
        : 'Elevating the digital experience across web and apps while exploring purposeful new releases.',
      status: 'upcoming',
      icon: Target,
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[var(--fa-bg)] border-b border-[var(--fa-border)] text-[var(--fa-text)]">
      <div className="mx-auto max-w-[1200px]">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <p className="text-xs font-semibold tracking-wider text-[var(--fa-accent)]">
            {kickerText}
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--fa-text)]"
            style={{ textWrap: 'balance' }}
          >
            {titleText}
          </h2>
          <p className="text-base text-[var(--fa-muted)] leading-relaxed">
            {subtitleText}
          </p>
        </div>

        {/* Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {milestones.map((m, index) => {
            const Icon = m.icon;
            const isCompleted = m.status === 'completed';
            return (
              <motion.div
                key={m.index}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                style={{ borderRadius: 'var(--fa-radius)' }}
                className={`bg-[var(--fa-surface)] border p-6 flex flex-col justify-between transition-colors ${
                  isCompleted ? 'border-[var(--fa-primary)]/45' : 'border-[var(--fa-border)]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[var(--fa-accent)]">
                      {m.index} · {m.phase}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                        isCompleted
                          ? 'border-[var(--fa-primary)] bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                          : 'border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-muted)]'
                      }`}
                    >
                      <Icon size={17} />
                    </div>
                  </div>

                  <h3 className="font-display text-base font-semibold text-[var(--fa-text)]">
                    {m.title}
                  </h3>

                  <p className="text-xs text-[var(--fa-muted)] leading-relaxed">{m.description}</p>
                </div>

                <div className="pt-4 mt-6 border-t border-[var(--fa-border)] flex items-center justify-between text-xs">
                  <span className="text-[var(--fa-muted)]">
                    {isCompleted ? (isRtl ? 'مكتمل' : 'Completed') : isRtl ? 'قيد التطوير' : 'In Progress'}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[var(--fa-primary)]">
                    2026
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
