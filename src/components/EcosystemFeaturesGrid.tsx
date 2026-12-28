import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  FileCheck2,
  Globe,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';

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
      icon: Download,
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
      icon: ShieldCheck,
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
      icon: FileCheck2,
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
      icon: Globe,
      titleAr: 'دعم كامل للغتين العربية والإنجليزية',
      descAr: 'تُبنى جميع الصفحات بدءاً باللغة العربية الفصحى واتجاه RTL، مع نسخة إنجليزية رسمية متكاملة.',
      titleEn: 'Arabic & English Support',
      descEn: 'Arabic-first RTL layout with complete, formal English parity across all pages.',
      actionAr: 'عن المنصة',
      actionEn: 'About Platform',
      onClick: onOpenAbout,
    },
    {
      id: 'documentation',
      index: '05',
      icon: BookOpen,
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
      icon: Mail,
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
      className="border-b border-[var(--fa-border)] bg-[var(--fa-bg-alt)]/55 py-10 px-4 sm:px-6 sm:py-16 lg:px-8 lg:py-20 text-[var(--fa-text)]"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-7 sm:mb-12 max-w-2xl space-y-2.5 sm:space-y-3">
          <p className="text-xs font-semibold text-[var(--fa-primary)]">
            {isAr ? 'معايير النشر والحوكمة' : 'Publishing Standards'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--fa-text)]">
            {isAr
              ? 'أسس رسمية تحكم جميع تطبيقات المنصة'
              : 'Formal standards guiding every platform release'}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
            {isAr
              ? 'نلتزم بتقديم معلومات واضحة ومحدّثة ووثائق قانونية صريحة لكل تطبيق يُنشر ضمن Family Apps.'
              : 'We maintain accurate product documentation, verified links, and explicit legal policies across Family Apps.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {standards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 sm:p-6 transition-colors hover:border-[var(--fa-primary)]"
              >
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] text-[var(--fa-primary)]">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--fa-muted)]">
                      {item.index}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[var(--fa-text)]">
                    {isAr ? item.titleAr : item.titleEn}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--fa-muted)]">
                    {isAr ? item.descAr : item.descEn}
                  </p>
                </div>

                {item.onClick && (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="mt-5 inline-flex min-h-[44px] items-center justify-between border-t border-[var(--fa-border)] pt-3 w-full text-xs font-semibold text-[var(--fa-primary)] hover:opacity-80 cursor-pointer"
                  >
                    <span>{isAr ? item.actionAr : item.actionEn}</span>
                    <ForwardArrow size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
