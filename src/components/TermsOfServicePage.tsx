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
import { useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';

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
  const overrides = useSiteOverrides();
  const [copied, setCopied] = useState(false);

  const customTermsTitle = pickBilingualOverride(
    lang,
    overrides?.legal.termsTitleEn,
    overrides?.legal.termsTitleAr,
    ''
  );
  const customTermsParagraphs = pickBilingualOverride(
    lang,
    overrides?.legal.termsBodyEn,
    overrides?.legal.termsBodyAr,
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
      title: isAr ? 'الاستخدام المشروع وقنوات التوزيع' : 'Permissible Usage & Official Distribution',
      body: isAr
        ? 'تُمنح رخصة استخدام شخصية غير حصرية للتطبيقات المتاحة. وتُنشر روابط التنزيل المعتمدة داخل صفحة كل تطبيق بعد التحقق من سلامة الإصدار وتاريخه، ويُحظر إساءة استخدام البرمجيات أو استغلالها في أنشطة ضارة.'
        : 'Users receive a personal, non-exclusive license to use available applications. Approved download links are published within each application page after version review. Malicious redistribution or abuse is prohibited.',
    },
    {
      num: '03',
      title: isAr ? 'الملكية الفكرية وحقوق المحتوى' : 'Intellectual Property Rights',
      body: isAr
        ? 'جميع التصاميم والهوية البصرية والنصوص التحريرية واللقطات الرسمية التابعة لمنظومة Family Apps هي حقوق فكرية محفوظة للمؤسس والمدير التنفيذي Mohammed Elsir.'
        : 'All visual identity assets, documentation, official screenshots, and editorial content belonging to Family Apps remain the protected intellectual property of Founder & Executive Director Mohammed Elsir.',
    },
    {
      num: '04',
      title: isAr ? 'استقلالية التشغيل ونطاق الضمان' : 'Local Operation & Scope of Warranty',
      body: isAr
        ? 'تُتاح التطبيقات بعد المراجعة الفنية وتُقدَّم وفق نطاق الاستخدام الموصوف في صفحة كل تطبيق، مع بيان واضح لحالة كل مشروع سواء أكان منشوراً أم قيد التطوير أم مخططاً له.'
        : 'Applications are provided following technical review within the scope documented on each product page, clearly distinguishing published releases from projects in development or planned.',
    },
    {
      num: '05',
      title: isAr ? 'الإدارة والتحديثات' : 'Governance & Updates',
      body: isAr
        ? 'يحتفظ المؤسس والمدير التنفيذي Mohammed Elsir بحق تطوير التطبيقات وتحديث خصائصها أو تعديل هذه الشروط بما يحافظ على وضوح الخدمة وسلامة المنظومة.'
        : 'Founder & Executive Director Mohammed Elsir reserves stewardship over application improvements, updates, and revisions to these terms to preserve service clarity and integrity.',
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

      {/* Hero Header */}
      <section className="border-b border-[var(--fa-border)] py-9 sm:py-16 bg-[var(--fa-surface)]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-6"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--fa-primary)]">
            <Scale className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'الوثيقة الرسمية لشروط وأحكام الاستخدام' : 'Official Terms of Service'}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
            {customTermsTitle ||
              (isAr ? 'شروط وأحكام استخدام المنصة' : 'Terms of Service & Usage Policy')}
          </h1>

          {customTermsParagraphs.length > 0 ? (
            <div className="space-y-3 text-sm sm:text-lg text-[var(--fa-muted)] leading-relaxed">
              {customTermsParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p className="text-sm sm:text-lg text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'تحدد هذه الوثيقة القانونية الضوابط المعتمدة لاستخدام موقع Family Apps وتطبيقاته، بإشراف المؤسس والمدير التنفيذي Mohammed Elsir منذ يناير 2026.'
                : 'This policy sets forth the governing rules for accessing Family Apps and its applications under Founder & Executive Director Mohammed Elsir since January 2026.'}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--fa-muted)] pt-1">
            <span>{isAr ? 'الإصدار: 2026.1' : 'Revision: 2026.1'}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'النفاذ: ساري' : 'Status: Effective'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--fa-primary)] font-semibold">
              {isAr ? 'معتمدة رسمياً' : 'Officially Ratified'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* Legal Articles */}
      <section className="py-9 sm:py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-7">
          {sections.map((sec, idx) => (
            <motion.article
              key={sec.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 sm:p-7 space-y-2.5 hover:border-[var(--fa-primary)] transition-colors"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-base sm:text-xl font-bold text-[var(--fa-accent)] shrink-0">
                  {sec.num}.
                </span>
                <h2 className="font-display text-lg sm:text-2xl font-bold text-[var(--fa-text)]">
                  {sec.title}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--fa-muted)] leading-relaxed">
                {sec.body}
              </p>
            </motion.article>
          ))}

          {/* Ratification Signature Box */}
          <div className="p-5 sm:p-7 rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--fa-text)]">
              {isAr ? 'الاعتماد الإداري الرسمي' : 'Administrative Ratification'}
            </h3>
            <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'أُعدت هذه الشروط واعتُمدت بإشراف مباشر من المؤسس والمدير التنفيذي Mohammed Elsir لضمان استخدام واضح وآمن لكافة مستخدمي المنظومة.'
                : 'Prepared and ratified under the direction of Founder & Executive Director Mohammed Elsir to maintain clear and respectful usage standards.'}
            </p>
            <div className="pt-4 border-t border-[var(--fa-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="font-bold text-base sm:text-lg text-[var(--fa-primary)] block">Mohammed Elsir</span>
                <span className="text-xs text-[var(--fa-muted)]">
                  {isAr ? 'المؤسس والمدير التنفيذي للمنظومة' : 'Founder & Executive Director'}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-[var(--fa-primary)] font-semibold">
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
              <button type="button" onClick={onOpenPrivacy} className="inline-flex min-h-[40px] items-center hover:text-[var(--fa-text)] cursor-pointer">
                {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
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
