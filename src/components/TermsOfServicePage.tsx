import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Scale,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';

interface TermsOfServicePageProps {
  lang: Language;
  onBackToHome: () => void;
  onOpenPrivacy: () => void;
  onOpenAbout: () => void;
}

export const TermsOfServicePage: React.FC<TermsOfServicePageProps> = ({
  lang,
  onBackToHome,
  onOpenPrivacy,
  onOpenAbout,
}) => {
  const isAr = lang === 'ar';
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    try {
      void navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const sections = [
    {
      num: '01',
      title: isAr ? 'الميثاق الأساسي والقبول بالشروط' : 'Fundamental Covenant & Agreement',
      body: isAr
        ? 'باستخدامك لمنظومة Family Apps أو تنزيلك لأي تطبيق عبر بوابتها الآمنة، فإنك توافق على الالتزام بهذه الشروط الصادرة والمعتمدة منذ تأسيس المنظومة في يناير 2026. وفي المقابل تضمن لك المنظومة برمجيات متقنة تحترم وقتك وخصوصيتك الكاملة.'
        : 'By accessing the Family Apps ecosystem or downloading packages through its verified portal, you agree to abide by these governing terms established in January 2026. In exchange, the ecosystem delivers crafted software built around privacy and human agency.',
    },
    {
      num: '02',
      title: isAr ? 'الاستخدام المشروع بضمان البوابة المؤمّنة' : 'Permissible Usage & Verified Distribution',
      body: isAr
        ? 'تُمنح رخصة استخدام شخصية ومهنية غير حصرية لكافة التطبيقات المتاحة. وتتم كافة عمليات التحميل حصرياً عبر بوابة التحقق الأمني لمدة 45 ثانية لضمان التوثيق وعدم التحميل الآلي العشوائي. يُحظر إساءة استخدام البرمجيات أو استغلالها في أنشطة ضارة أو محاولات قرصنة.'
        : 'Users receive a personal, non-exclusive license to run ecosystem applications. All downloads are gated strictly through the 45-second integrity verification portal to deter automated scraping. Malicious redistribution or reverse-engineering for abuse is strictly forbidden.',
    },
    {
      num: '03',
      title: isAr ? 'الملكية الفكرية والهوية الهندسية' : 'Intellectual Property & Geometric Craft',
      body: isAr
        ? 'جميع التصاميم الهندسية، والعلامات البصرية، ونظام الألوان النهاري والليلي، ومكتبات الحركة، والمحتوى التحريري لمنظومة Family Apps هي حقوق فكرية أصيلة ومحمية مملوكة للمؤسس والمدير التنفيذي Mohammed Elsir.'
        : 'All calligraphic emblems, geometric design tokens, bespoke typography pairings, kinetic choreography, and editorial publications remain the protected intellectual craft of Founder & Executive Director Mohammed Elsir.',
    },
    {
      num: '04',
      title: isAr ? 'استقلالية التشغيل والضمان البرمجي' : 'Local Autonomy & Software Warranty',
      body: isAr
        ? 'تُقدَّم البرمجيات وفق مبدأ التشغيل المحلي الآمن في صندوق عزل، وتُفحص جميع الإصدارات بعناية فائقة وببصمات SHA-256 قبل النشر، وتُتاح للمستخدمين وفق أعلى معايير الاعتمادية مع إخلاء المسؤولية عن الاستخدام الخارج عن النطاق المشروع.'
        : 'Applications run locally in sandboxed client environments. Every release package undergoes executive auditing and SHA-256 verification before publication, provided on an as-is basis for responsible productivity.',
    },
    {
      num: '05',
      title: isAr ? 'الإدارة التنفيذية والتطوير المستمر' : 'Executive Governance & Updates',
      body: isAr
        ? 'يحتفظ المؤسس والمدير التنفيذي Mohammed Elsir بحق تطوير التطبيقات وتحديث ميزاتها أو تعديل هذه الشروط بما يعزز الأمان الرقمي وجودة المنظومة لخدمة المستخدمين بأعلى كفاءة.'
        : 'Founder & Executive Director Mohammed Elsir reserves full stewardship over application enhancements, security patches, and updates to this agreement to maintain the highest ecosystem standards.',
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--fa-bg)] text-[var(--fa-text)] pb-24 transition-colors duration-300">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--fa-border)] bg-[var(--fa-bg)]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--fa-muted)] hover:text-[var(--fa-text)] transition-colors cursor-pointer"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-surface)] text-xs text-[var(--fa-muted)] hover:text-[var(--fa-text)] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الرابط' : 'Copy link')}</span>
            </button>
            <span className="text-xs font-mono text-[var(--fa-accent)]">TERMS · 2026</span>
          </div>
        </div>
      </header>

      {/* Hero Header */}
      <section className="border-b border-[var(--fa-border)] py-14 sm:py-20 bg-[var(--fa-surface)]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
            <Scale className="w-4 h-4" />
            <span>{isAr ? 'الوثيقة الرسمية لشروط وأحكام الاستخدام' : 'Official Terms of Service & Legal Covenant'}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            {isAr ? 'شروط وأحكام استخدام المنظومة' : 'Terms of Service & Usage Framework'}
          </h1>

          <p className="text-base sm:text-lg text-[var(--fa-muted)] leading-relaxed">
            {isAr
              ? 'تحدد هذه الوثيقة القانونية الرسمية الضوابط التعاقدية والأخلاقية لاستخدام منظومة Family Apps وتطبيقاتها، تأسست واعتُمدت في يناير 2026 بإشراف المؤسس والمدير التنفيذي Mohammed Elsir.'
              : 'This official legal charter sets forth the governing covenants for utilizing Family Apps and its distribution portal, established and ratified in January 2026 under Founder & Executive Director Mohammed Elsir.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--fa-muted)] pt-2">
            <span>{isAr ? 'الإصدار: 2026.1' : 'Revision: 2026.1'}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'النفاذ: ساري فورياً' : 'Status: Effective Immediately'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {isAr ? 'معتمد وموثق رسمياً' : 'Officially Ratified'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* Legal Articles */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 space-y-8">
          {sections.map((sec, idx) => (
            <motion.article
              key={sec.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              style={{ borderRadius: 'var(--fa-radius)' }}
              className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 sm:p-8 space-y-3 hover:border-[var(--fa-accent)] transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="font-display font-mono text-xl font-bold text-[var(--fa-accent)]">
                  {sec.num}.
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--fa-text)]">
                  {sec.title}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--fa-muted)] leading-relaxed">
                {sec.body}
              </p>
            </motion.article>
          ))}

          {/* Ratification Signature Box */}
          <div className="p-6 sm:p-8 rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] space-y-4 shadow-md">
            <h3 className="font-display text-lg font-bold text-[var(--fa-text)]">
              {isAr ? 'الاعتماد التنفيذي الرسمي' : 'Executive Ratification & Attestation'}
            </h3>
            <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'أُعدت هذه الشروط واعتُمدت بصفة رسمية وتحت الإشراف المباشر من المؤسس والمدير التنفيذي Mohammed Elsir لضمان تجربة برمجية آمنة وراقية لكافة مستخدمي المنظومة.'
                : 'Drafted and ratified under the personal direction of Founder & Executive Director Mohammed Elsir to preserve safe, respectful, and enduring software craft.'}
            </p>
            <div className="pt-4 border-t border-[var(--fa-border)] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-bold text-lg text-[var(--fa-accent)] block">Mohammed Elsir</span>
                <span className="text-xs text-[var(--fa-muted)]">
                  {isAr ? 'المؤسس والمدير التنفيذي للمنظومة' : 'Founder & Executive Director'}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>RATIFIED JANUARY 2026</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-[var(--fa-border)] flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToHome}
              className="text-sm font-semibold text-[var(--fa-accent)] hover:underline cursor-pointer"
            >
              {isAr ? '← العودة للتطبيقات والكتالوج' : '← Return to App Showcase'}
            </button>

            <div className="flex items-center gap-4 text-xs text-[var(--fa-muted)]">
              <button type="button" onClick={onOpenPrivacy} className="hover:text-[var(--fa-text)] cursor-pointer">
                {isAr ? 'سياسة الخصوصية والأمان' : 'Privacy & Security'}
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={onOpenAbout} className="hover:text-[var(--fa-text)] cursor-pointer">
                {isAr ? 'عن المنظومة والمؤسس' : 'About the Ecosystem'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
