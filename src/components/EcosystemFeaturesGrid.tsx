import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { SITE_BACKGROUNDS } from '../data/brandBackgrounds';

interface EcosystemFeaturesGridProps {
  lang: Language;
  onOpenDownload?: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onOpenAbout?: () => void;
  onOpenContact?: () => void;
}

export const EcosystemFeaturesGrid: React.FC<EcosystemFeaturesGridProps> = ({
  lang,
  onOpenDownload,
  onOpenPrivacy,
  onOpenTerms,
  onOpenAbout,
  onOpenContact,
}) => {
  const isAr = lang === 'ar';
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const standards = [
    {
      id: 'official-distribution',
      index: '01',
      titleAr: 'قنوات نشر رسمية وموثقة',
      descAr: 'تُنشر الإصدارات المعتمدة داخل صفحة كل تطبيق مع بيان رقم الإصدار وتاريخ التحديث والملاحظات الرسمية.',
      titleEn: 'Verified Release Channels',
      descEn: 'Approved releases are published inside each application page with version metadata and notes.',
      actionAr: 'صفحة الإصدارات',
      actionEn: 'Releases Page',
      onClick: onOpenDownload,
    },
    {
      id: 'privacy-charter',
      index: '02',
      titleAr: 'ميثاق الخصوصية وحماية البيانات',
      descAr: 'وثيقة رسمية توضّح سياسة الموقع في حفظ تفضيلات الزائر والتعامل مع المراسلات المرسلة عبر النماذج.',
      titleEn: 'Privacy Charter',
      descEn: 'Clear documentation describing how preferences and contact inquiries are handled.',
      actionAr: 'قراءة السياسة',
      actionEn: 'Read Policy',
      onClick: onOpenPrivacy,
    },
    {
      id: 'terms-of-use',
      index: '03',
      titleAr: 'شروط الاستخدام والملكية الفكرية',
      descAr: 'ضوابط استخدام صفحات المنصة وحقوق المحتوى والتصاميم واللقطات الرسمية التابعة لـ Family Apps.',
      titleEn: 'Terms of Use & IP',
      descEn: 'Usage terms governing platform pages, official documentation, and published assets.',
      actionAr: 'عرض الشروط',
      actionEn: 'View Terms',
      onClick: onOpenTerms,
    },
    {
      id: 'bilingual-standards',
      index: '04',
      titleAr: 'دعم كامل للغتين العربية والإنجليزية',
      descAr: 'تُبنى جميع الصفحات بدءًا باللغة العربية الفصحى واتجاه RTL، مع نسخة إنجليزية رسمية متكاملة.',
      titleEn: 'Arabic & English Support',
      descEn: 'Arabic-first RTL layout with complete, formal English parity across all pages.',
      actionAr: 'عن المنصة',
      actionEn: 'About Platform',
      onClick: onOpenAbout,
    },
    {
      id: 'documentation',
      index: '05',
      titleAr: 'توثيق صريح لحالة كل مشروع',
      descAr: 'تمييز واضح بين التطبيقات المنشورة، والمشاريع قيد التطوير، والخطط المستقبلية دون بيانات غير موثقة.',
      titleEn: 'Transparent Status Records',
      descEn: 'Clear separation between published software, active builds, and planned initiatives.',
      actionAr: 'التعريف بالمنصة',
      actionEn: 'Platform Profile',
      onClick: onOpenAbout,
    },
    {
      id: 'correspondence',
      index: '06',
      titleAr: 'قناة مراسلة ودعم رسمية',
      descAr: 'إمكانية إرسال الاستفسارات والملاحظات الفنية مباشرة إلى إدارة المنصة للمتابعة والرد.',
      titleEn: 'Official Correspondence',
      descEn: 'Direct channel to submit inquiries and technical feedback to platform administration.',
      actionAr: 'التواصل معنا',
      actionEn: 'Contact Us',
      onClick: onOpenContact,
    },
  ];

  return (
    <section
      id="standards"
      className="relative overflow-hidden border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55 py-14 px-4 sm:px-6 sm:py-20 lg:px-8 lg:py-24 text-[var(--fa-text)] transition-colors duration-200"
    >
      {/* Standalone Family House Standards Backdrop */}
      <img
        src={SITE_BACKGROUNDS.aboutFamilyHouse.src}
        alt=""
        aria-hidden="true"
        width={SITE_BACKGROUNDS.aboutFamilyHouse.width}
        height={SITE_BACKGROUNDS.aboutFamilyHouse.height}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-42 dark:opacity-25 select-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ltr:bg-gradient-to-r rtl:bg-gradient-to-l from-[var(--fa-bg)]/92 via-[var(--fa-bg-alt)]/78 to-[var(--fa-bg)]/86"
      />
      <div className="relative z-10 mx-auto max-w-[1280px] grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 lg:items-start">
        {/* Left Sticky Heading Column (Pure Typography, Zero Photos) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
          <p className="text-xs font-semibold text-[var(--fa-primary)]">
            <span className="tabular-nums">02</span>
            <span aria-hidden="true" className="mx-2 text-[var(--fa-muted)]">
              /
            </span>
            {isAr ? 'معايير النشر والحوكمة' : 'Publishing Standards'}
          </p>
          <h2
            className="font-display font-semibold tracking-tight leading-[1.18]"
            style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
          >
            {isAr
              ? 'أسس رسمية تحكم جميع تطبيقات المنظومة'
              : 'Formal standards guiding every release'}
          </h2>
          <p className="text-sm leading-[1.85] text-[var(--fa-muted)]">
            {isAr
              ? 'نلتزم بتقديم معلومات دقيقة ومحدّثة ووثائق قانونية صريحة لكل تطبيق يُنشر ضمن Family Apps.'
              : 'We maintain accurate product documentation, verified links, and explicit legal policies across Family Apps.'}
          </p>
        </div>

        {/* Right Unified Hairline-Divided 2x3 Frosted Glass Matrix */}
        <div className="lg:col-span-8 overflow-hidden rounded-2xl border border-[var(--fa-border-strong)]/45 bg-[var(--fa-surface)]/86 backdrop-blur-[12px] shadow-[0_14px_38px_-26px_rgba(11,40,29,0.22)] grid grid-cols-1 sm:grid-cols-2">
          {standards.map((item, idx) => {
            const isBottomRow = idx >= 4;
            const isSecondCol = idx % 2 === 1;
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between gap-5 p-6 transition-colors hover:bg-[var(--fa-bg)]/60 ${
                  !isBottomRow ? 'border-b border-[var(--fa-border)]' : 'border-b sm:border-b-0 border-[var(--fa-border)] last:border-b-0'
                } ${isSecondCol ? 'sm:border-s sm:border-[var(--fa-border)]' : ''}`}
              >
                <div className="space-y-3">
                  <span className="tabular-nums text-xs font-semibold text-[var(--fa-accent)]">
                    {item.index}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[var(--fa-text)]">
                    {isAr ? item.titleAr : item.titleEn}
                  </h3>
                  <p className="text-sm leading-[1.75] text-[var(--fa-muted)]">
                    {isAr ? item.descAr : item.descEn}
                  </p>
                </div>

                {item.onClick && (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[var(--fa-primary)] hover:text-[var(--fa-accent)] transition-colors cursor-pointer self-start"
                  >
                    <span>{isAr ? item.actionAr : item.actionEn}</span>
                    <ForwardArrow size={13} aria-hidden="true" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
