import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  EyeOff,
  FileCheck,
  Lock,
  ServerOff,
  ShieldCheck,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';

interface PrivacySecurityPageProps {
  lang: Language;
  onBackToHome: () => void;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
}

export const PrivacySecurityPage: React.FC<PrivacySecurityPageProps> = ({
  lang,
  onBackToHome,
  onOpenTerms,
  onOpenAbout,
}) => {
  const isAr = lang === 'ar';
  const overrides = useSiteOverrides();
  const [copied, setCopied] = useState(false);

  const customPrivacyTitle = pickBilingualOverride(
    lang,
    overrides?.legal.privacyTitleEn,
    overrides?.legal.privacyTitleAr,
    ''
  );
  const customPrivacyParagraphs = pickBilingualOverride(
    lang,
    overrides?.legal.privacyBodyEn,
    overrides?.legal.privacyBodyAr,
    ''
  )
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const handleCopyLink = () => {
    try {
      void navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const guarantees = [
    {
      icon: ServerOff,
      title: isAr ? 'صفر خوادم تتبع وتجسس' : 'Zero Surveillance Servers',
      desc: isAr
        ? 'لا تجمع تطبيقاتنا سجلات نشاطك أو نقراتك ولا ترسل مستنداتك لأي خادم خارجي. كل عملك يظل محلياً بأمان تام على جهازك.'
        : 'Our applications never transmit keystrokes, usage analytics, or personal documents to third-party servers. All processing remains strictly local.',
    },
    {
      icon: Lock,
      title: isAr ? 'عزل أمني مشفر (Sandbox)' : 'Sandboxed Local Isolation',
      desc: isAr
        ? 'يعمل كل تطبيق في بيئة تشغيل معزولة، مما يمنع تسرّب البيانات بين التطبيقات أو إجراء اتصالات شبكة غير مصرح بها.'
        : 'Every application runs inside strict execution sandboxing, isolating files and preventing unauthorized background network activity.',
    },
    {
      icon: EyeOff,
      title: isAr ? 'حصانة كاملة من الإعلانات' : 'Total Ad-Tracker Immunity',
      desc: isAr
        ? 'منظومتنا مصممة على احترام عقل ووقت المستخدم؛ فلا وجود لرموز الإعلانات أو معرّفات التتبع التجاري أو سماسرة البيانات.'
        : 'Engineered without advertising beacons, fingerprinting SDKs, or behavioral ad networks. Your focus remains strictly yours.',
    },
    {
      icon: FileCheck,
      title: isAr ? 'التحقق من سلامة الإصدارات' : 'Verified Release Integrity',
      desc: isAr
        ? 'تُنشر روابط التنزيل المعتمدة داخل صفحة كل تطبيق بعد المراجعة الرسمية والتأكد من سلامة المصدر ورقم الإصدار.'
        : 'Approved download links are published strictly within each application page after formal review and version verification.',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--fa-bg)] text-[var(--fa-text)] pb-16 transition-colors duration-300">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--fa-border)] bg-[var(--fa-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--fa-muted)] hover:text-[var(--fa-text)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAr ? <ArrowRight className="w-4 h-4 shrink-0" /> : <ArrowLeft className="w-4 h-4 shrink-0" />}
            <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex min-h-[40px] items-center gap-1.5 px-3 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] text-xs font-medium text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[var(--fa-primary)]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الرابط' : 'Copy link')}</span>
          </button>
        </div>
      </header>

      {/* Official Charter Hero */}
      <section className="border-b border-[var(--fa-border)] py-9 sm:py-16 bg-[var(--fa-surface)]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-primary)]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'الوثيقة الرسمية للخصوصية وحماية البيانات' : 'Official Privacy & Data Protection Policy'}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
            {customPrivacyTitle ||
              (isAr
                ? 'ميثاق الخصوصية وحماية البيانات'
                : 'Privacy & Data Protection Charter')}
          </h1>

          {customPrivacyParagraphs.length > 0 ? (
            <div className="space-y-3 text-sm sm:text-lg text-[var(--fa-muted)] leading-relaxed">
              {customPrivacyParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p className="text-sm sm:text-lg text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'وُضعت هذه الوثيقة الرسمية بإشراف المؤسس Mohammed Elsir، لتوضيح التزام منظومة Family Apps بحماية خصوصية المستخدم وتحديد أسلوب التعامل مع البيانات والمراسلات.'
                : 'Drafted under the oversight of Founder Mohammed Elsir to clarify Family Apps’ commitment to user privacy and responsible data handling.'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fa-muted)] pt-1">
            <span>{isAr ? 'الاعتماد: يناير 2026' : 'Effective: January 2026'}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'النطاق: كافة تطبيقات المنصة' : 'Scope: All Platform Applications'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--fa-primary)] font-semibold">
              {isAr ? 'الحالة: سارية' : 'Status: Active'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* Four Engineering Security Guarantees */}
      <section className="border-b border-[var(--fa-border)] py-9 sm:py-16">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <h2 className="font-display text-xl sm:text-2xl font-bold">
            {isAr ? 'المبادئ الأساسية للخصوصية والأمان' : 'Core Privacy & Security Principles'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {guarantees.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 sm:p-6 space-y-3 hover:border-[var(--fa-primary)] transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[var(--fa-bg)] border border-[var(--fa-border)] flex items-center justify-center text-[var(--fa-primary)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[var(--fa-text)]">{item.title}</h3>
                  <p className="text-sm text-[var(--fa-muted)] leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formal Detailed Privacy & Security Essay */}
      <section className="py-9 sm:py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 space-y-9 sm:space-y-12">
          <article className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold flex items-baseline gap-2.5">
              <span className="font-mono text-[var(--fa-accent)] shrink-0">01.</span>
              <span>{isAr ? 'مبدأ الحد الأدنى من البيانات' : 'Data Minimization Principle'}</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--fa-text)] leading-relaxed">
              {isAr
                ? 'تعتمد منظومة Family Apps على تقليل جمع البيانات إلى أضيق نطاق ممكن. وتُحفظ تفضيلات العرض واللغة محلياً على جهاز المستخدم، دون إنشاء ملفات تتبع شخصية أو بيع أي معلومات لأطراف خارجية.'
                : 'Family Apps minimizes data collection to the strict operational minimum. Display and language preferences are stored locally on the user device without personal tracking profiles or data brokerage.'}
            </p>
          </article>

          <article className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold flex items-baseline gap-2.5">
              <span className="font-mono text-[var(--fa-accent)] shrink-0">02.</span>
              <span>{isAr ? 'قنوات النشر الرسمية ومراجعة الحزم' : 'Official Release Channels & Review'}</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--fa-text)] leading-relaxed">
              {isAr
                ? 'تُتاح روابط التنزيل الفعلية حصرياً داخل صفحة التطبيق المعتمد وبعد مراجعة رقم الإصدار وتاريخ التحديث والملاحظات الفنية، منعاً لانتشار أي روابط غير رسمية أو غير موثقة.'
                : 'Actual download links are provided strictly inside approved application pages alongside version details, release dates, and notes, preventing unofficial or unverified distributions.'}
            </p>
          </article>

          <article className="space-y-3">
            <h2 className="font-display text-xl sm:text-2xl font-bold flex items-baseline gap-2.5">
              <span className="font-mono text-[var(--fa-accent)] shrink-0">03.</span>
              <span>{isAr ? 'التواصل الطوعي وسرية الاستفسارات' : 'Voluntary Inquiries & Confidentiality'}</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--fa-text)] leading-relaxed">
              {isAr
                ? 'عندما تتواصل معنا عبر نموذج الاتصال الرسمي، تُحفظ رسالتك بضوابط صلاحية مقيدة بحيث لا يطّلع عليها سوى إدارة المنصة للرد على استفسارك، ولا تُشارك أو تُباع لأي جهة خارجية.'
                : 'When you contact us voluntarily through the official inquiry form, your message is protected under restricted access rules solely so platform administration can respond to your request.'}
            </p>
          </article>

          {/* Formal Executive Ratification */}
          <div className="p-5 sm:p-7 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] space-y-4">
            <h3 className="font-display text-lg font-bold">
              {isAr ? 'الاعتماد الإداري للوثيقة' : 'Administrative Ratification'}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
              {isAr
                ? '«نلتزم في منظومة Family Apps منذ تأسيسها في يناير 2026 بصون خصوصية المستخدم وتقديم وثائق واضحة وشروط شفافة لجميع التطبيقات.»'
                : '“Since January 2026, Family Apps commits to protecting user privacy and maintaining clear, transparent documentation across all applications.”'}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[var(--fa-border)]">
              <div>
                <span className="font-bold text-base sm:text-lg block text-[var(--fa-primary)]">Mohammed Elsir</span>
                <span className="text-xs text-[var(--fa-muted)]">
                  {isAr ? 'المؤسس والمدير التنفيذي للمنظومة' : 'Founder & Executive Director'}
                </span>
              </div>
              <div className="text-xs text-[var(--fa-primary)] flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isAr ? 'معتمدة في يناير 2026' : 'Ratified January 2026'}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[var(--fa-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--fa-primary)] hover:underline cursor-pointer"
            >
              {isAr ? '← العودة للتطبيقات والدليل' : '← Return to App Directory'}
            </button>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--fa-muted)]">
              <button type="button" onClick={onOpenTerms} className="inline-flex min-h-[40px] items-center hover:text-[var(--fa-text)] cursor-pointer">
                {isAr ? 'شروط الاستخدام' : 'Terms of Service'}
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={onOpenAbout} className="inline-flex min-h-[40px] items-center hover:text-[var(--fa-text)] cursor-pointer">
                {isAr ? 'عن المنصة' : 'About the Platform'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
