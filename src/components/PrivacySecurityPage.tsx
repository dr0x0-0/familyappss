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
      title: isAr ? 'بصمة تحقق مشفرة SHA-256' : 'Cryptographic SHA-256 Verification',
      desc: isAr
        ? 'يخضع كل رابط تنزيل لفحص أمان مؤقت مدته 45 ثانية ومطابقة بصمة رقمية لضمان وصول الملف سليماً وخالياً من أي عبث.'
        : 'Every software release undergoes a mandatory 45-second security audit and SHA-256 verification before unlocking.',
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
            <span className="text-xs font-mono text-[var(--fa-accent)]">GOVERNANCE · 2026</span>
          </div>
        </div>
      </header>

      {/* Official Charter Hero */}
      <section className="border-b border-[var(--fa-border)] py-14 sm:py-20 bg-[var(--fa-surface)]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--fa-accent)] uppercase">
            <ShieldCheck className="w-4 h-4" />
            <span>{isAr ? 'الوثيقة الرسمية للخصوصية وسيادة البيانات' : 'Official Privacy & Data Sovereignty Charter'}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            {isAr
              ? 'ميثاق الخصوصية وحصانة الأمان الرقمي'
              : 'Privacy, Security & Digital Immunity Charter'}
          </h1>

          <p className="text-base sm:text-lg text-[var(--fa-muted)] leading-relaxed">
            {isAr
              ? 'وُضعت هذه الوثيقة الرسمية برعاية واعتماد مباشر من المؤسس والمدير التنفيذي Mohammed Elsir، لترسخ عهد منظومة Family Apps الأبدي بصون خصوصية المستخدم وتشغيل التطبيقات بأمان تام.'
              : 'Formally drafted under the personal oversight of Founder & Executive Director Mohammed Elsir to codify Family Apps’ inviolable guarantee of user privacy and sandboxed digital safety.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--fa-muted)] pt-2">
            <span>{isAr ? 'الاعتماد: يناير 2026' : 'Ratified: January 2026'}</span>
            <span aria-hidden="true">·</span>
            <span>{isAr ? 'النطاق: كافة تطبيقات وخدمات المنظومة' : 'Scope: All Ecosystem Applications'}</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {isAr ? 'الحالة: سارية وملزمة' : 'Status: Active & Enforced'}
            </span>
          </div>
        </motion.div>
      </section>

      {/* Four Engineering Security Guarantees */}
      <section className="border-b border-[var(--fa-border)] py-12 sm:py-16">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-8">
          <h2 className="font-display text-2xl font-bold">
            {isAr ? 'الضمانات الهندسية والأمنية الأساسية' : 'Core Engineering & Security Guarantees'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {guarantees.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  style={{ borderRadius: 'var(--fa-radius)' }}
                  className="border border-[var(--fa-border)] bg-[var(--fa-surface)] p-6 space-y-3 hover:border-[var(--fa-accent)] transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[var(--fa-bg)] border border-[var(--fa-border)] flex items-center justify-center text-[var(--fa-accent)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--fa-text)]">{item.title}</h3>
                  <p className="text-sm text-[var(--fa-muted)] leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Formal Detailed Privacy & Security Essay */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 space-y-12">
          <article className="space-y-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2.5">
              <span className="font-mono text-[var(--fa-accent)]">01.</span>
              <span>{isAr ? 'فلسفة التجميع الصفري: بياناتك ملكك وحدك' : 'Zero-Collection Philosophy: Your Data Stays Yours'}</span>
            </h2>
            <div className="text-sm sm:text-base text-[var(--fa-text)] leading-relaxed space-y-3">
              <p>
                {isAr
                  ? 'تنبثق هندسة Family Apps من مبدأ راسخ: «البيانات الأكثر أماناً هي تلك التي لم تُجمع من الأساس». على عكس المنصات التقليدية التي تبني ملفات تتبع خفية حول سلوك المستخدمين، صُممت تطبيقاتنا لتعمل محلياً داخل متصفحك أو جهازك مباشرة دون رفع أي ملفات أو ملاحظات شخصية إلى السحابة.'
                  : 'Family Apps is architected on a crystal-clear principle: "The safest personal data is data never collected in the first place." All creative outputs, notes, preferences, and local states live safely on your own hardware without hidden sync.'}
              </p>
            </div>
          </article>

          <article className="space-y-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2.5">
              <span className="font-mono text-[var(--fa-accent)]">02.</span>
              <span>{isAr ? 'حوكمة بوابة التنزيل المؤمّنة (45 ثانية)' : '45-Second Download Portal & Package Integrity'}</span>
            </h2>
            <div className="text-sm sm:text-base text-[var(--fa-text)] leading-relaxed space-y-3">
              <p>
                {isAr
                  ? 'لضمان سلامة الحزم البرمجية ومنع الاستغلال الآلي أو الروابط العشوائية، تخضع كافة عمليات التنزيل لبوابة فحص زمنية إلزامية مدتها 45 ثانية يتم خلالها التحقق من التوقيع الرقمي وتطابق بصمة التجزئة المشفرة SHA-256 قبل إتاحة رابط التنزيل.'
                  : 'To safeguard release provenance and deter automated link harvesting, every download routes through a mandatory 45-second security inspection gate verifying signature authenticity and SHA-256 package hashes prior to release.'}
              </p>
            </div>
          </article>

          <article className="space-y-4">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2.5">
              <span className="font-mono text-[var(--fa-accent)]">03.</span>
              <span>{isAr ? 'التواصل الطوعي وسرية الاستفسارات' : 'Voluntary Inquiries & Strict Confidentiality'}</span>
            </h2>
            <div className="text-sm sm:text-base text-[var(--fa-text)] leading-relaxed space-y-3">
              <p>
                {isAr
                  ? 'عندما تتواصل معنا عبر نموذج الاتصال الرسمي، تُخزّن رسالتك في قاعدة بيانات مشفرة مقيّدة الصلاحيات، بحيث لا يُسمح بالاطلاع عليها إلا للحساب التنفيذي المعتمد للمدير التنفيذي للرد على استفسارك، ولا تُشارك أو تُباع لأي جهة خارجية.'
                  : 'When you contact us voluntarily through our inquiry form, your message is protected by strict role-gated security rules readable exclusively by the verified Executive Director—never shared, brokered, or syndicated.'}
              </p>
            </div>
          </article>

          {/* Formal Executive Ratification */}
          <div className="p-6 sm:p-8 rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] space-y-4 shadow-md">
            <h3 className="font-display text-lg font-bold">
              {isAr ? 'تعهد المؤسس والاعتماد التنفيذي' : 'Founder Pledge & Executive Ratification'}
            </h3>
            <p className="text-sm sm:text-base italic leading-relaxed text-[var(--fa-muted)]">
              {isAr
                ? '«أتعهد بصفتي المؤسس والمدير التنفيذي لمنظومة Family Apps منذ تأسيسها في يناير 2026 بأن تظل خصوصية المستخدم وأمان برمجياته خطاً أحمر لا يُمس، وأن تبقى تطبيقاتنا نموذجاً للثقة والأصالة والهدوء الرقمي.»'
                : '“I affirm as Founder and Executive Director of Family Apps since January 2026 that user privacy and software integrity are sacred pillars we will never compromise for commercial convenience.”'}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--fa-border)]">
              <div>
                <span className="font-bold text-lg block text-[var(--fa-accent)]">Mohammed Elsir</span>
                <span className="text-xs text-[var(--fa-muted)]">
                  {isAr ? 'المؤسس والمدير التنفيذي للمنظومة' : 'Founder & Executive Director'}
                </span>
              </div>
              <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-semibold">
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
              <button type="button" onClick={onOpenTerms} className="hover:text-[var(--fa-text)] cursor-pointer">
                {isAr ? 'شروط الاستخدام' : 'Terms of Service'}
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
