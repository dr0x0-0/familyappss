import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Cookie,
  Database,
  ExternalLink,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { useSiteOverrides } from '../context/SiteLiveContentContext';
import { pickBilingualOverride } from '../utils/siteOverrides';
import {
  CURRENT_POLICY_VERSION,
  LEGAL_CONTACT_EMAIL,
  POLICY_EFFECTIVE_DATE_AR,
  POLICY_EFFECTIVE_DATE_EN,
} from '../utils/legalConsent';

interface PrivacySecurityPageProps {
  lang: Language;
  onBackToHome: () => void;
  onOpenTerms: () => void;
  onOpenAbout: () => void;
  onOpenConsent?: () => void;
}

interface PolicyArticle {
  num: string;
  title: string;
  body: string;
  bullets?: string[];
  links?: Array<{ label: string; href: string }>;
}

export const PrivacySecurityPage: React.FC<PrivacySecurityPageProps> = ({
  lang,
  onBackToHome,
  onOpenTerms,
  onOpenAbout,
  onOpenConsent,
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

  const pillars = [
    {
      icon: Database,
      title: isAr ? 'تقليل جمع البيانات' : 'Data Minimization',
      desc: isAr
        ? 'نقتصر في التعامل مع البيانات على الحد الأدنى اللازم لتشغيل الخدمات الأساسية والرد على رسائل الدعم والاستفسارات.'
        : 'We limit data handling strictly to what is necessary for core site functionality and responding to voluntary support inquiries.',
    },
    {
      icon: Cookie,
      title: isAr ? 'إعلانات مشروطة بالموافقة' : 'Consent-Gated Advertising',
      desc: isAr
        ? 'لا تُحمَّل وحدات الإعلانات الخارجية إلا بعد موافقتك الصريحة عبر شريط الموافقة، ويمكنك رفضها أو سحب موافقتك في أي وقت.'
        : 'Optional third-party advertising units remain disabled until you grant explicit consent, revocable at any time.',
    },
    {
      icon: Lock,
      title: isAr ? 'اتصال مشفّر وحماية ضد العبث' : 'Encrypted Transit & Safeguards',
      desc: isAr
        ? 'تُحمى البيانات أثناء النقل عبر بروتوكولات تشفير قياسية مع آليات تحقق أمني للحد من الوصول غير المصرح به والرسائل الآلية.'
        : 'Communications use standard encrypted transport alongside access controls and anti-bot safeguards to reduce abuse.',
    },
    {
      icon: UserCheck,
      title: isAr ? 'حقوق المستخدم الكاملة' : 'Respect for User Rights',
      desc: isAr
        ? 'يحق لك طلب الاطلاع على بيانات مراسلاتك أو تصحيحها أو حذفها أو سحب موافقتك عبر بريد الدعم الرسمي في أي وقت.'
        : 'You may request access, correction, or deletion of inquiry records and withdraw consent anytime through official support.',
    },
  ];

  const articles: PolicyArticle[] = [
    {
      num: '01',
      title: isAr
        ? 'الجهة المسؤولة وقناة الدعم الرسمية'
        : 'Responsible Party & Official Support Contact',
      body: isAr
        ? `الجهة المسؤولة عن هذه السياسة هي منصة Family Apps (مؤسَّسة في يناير 2026). لأي استفسارات تتعلق بالخصوصية أو طلبات حقوق البيانات أو البلاغات الأمنية، يُرجى التواصل حصراً عبر بريد الدعم الفني الرسمي: ${LEGAL_CONTACT_EMAIL}. يسري هذا الإصدار (${CURRENT_POLICY_VERSION}) اعتباراً من ${POLICY_EFFECTIVE_DATE_AR}.`
        : `The party responsible for this policy is the Family Apps platform (established January 2026). For privacy questions, data requests, or security reports, contact our official support team exclusively at ${LEGAL_CONTACT_EMAIL}. Revision ${CURRENT_POLICY_VERSION} is effective ${POLICY_EFFECTIVE_DATE_EN}.`,
    },
    {
      num: '02',
      title: isAr
        ? 'فئات البيانات التي قد تُعالج'
        : 'Categories of Information Processed',
      body: isAr
        ? 'نتعامل بشفافية مع الفئات الأساسية من البيانات دون الإفصاح عن تفاصيل داخلية غير لازمة للمستخدم:'
        : 'Depending on how you interact with the platform, the following general categories of information may be processed:',
      bullets: isAr
        ? [
            'معلومات المراسلة الطوعية: الاسم والبريد الإلكتروني وموضوع ومحتوى الرسالة عند استخدام نموذج التواصل فقط.',
            'تفضيلات العرض الأساسية: لغة الواجهة ومظهر العرض وسجل قرار الموافقة والتحقق البشري داخل متصفحك.',
            'بيانات تقنية قياسية: معلومات الاتصال الأساسية التي قد تعالجها خدمات الاستضافة والشبكة لضمان التوصيل الآمن ومكافحة إساءة الاستخدام.',
            'بيانات إعلانية اختيارية (عند الموافقة فقط): قد تعالج الجهات الإعلانية الخارجية معرّفات أو ملفات ارتباط قياسية لعرض الإعلانات وقياس أدائها.',
          ]
        : [
            'Voluntary correspondence: name, email address, subject, and message content provided solely when using the Contact form.',
            'Essential browser preferences: display language, light/dark theme, consent status, and temporary session verification.',
            'Standard technical metadata: routine connection signals processed by hosting and network services to maintain security and uptime.',
            'Optional advertising signals (ONLY if accepted): third-party advertising providers may use standard cookies or identifiers to deliver and measure ads.',
          ],
    },
    {
      num: '03',
      title: isAr
        ? 'ملفات تعريف الارتباط والتخزين المحلي والتحقق الأمني'
        : 'Cookies, Local Storage & Verification',
      body: isAr
        ? 'يفرّق الموقع بوضوح بين التخزين الأساسي والاختياري:'
        : 'We separate strictly essential browser storage from optional third-party services:',
      bullets: isAr
        ? [
            'التخزين الأساسي (ضروري للتشغيل): يُستخدم لحفظ تفضيلات اللغة والمظهر وحالة الموافقة على الشروط وإتمام التحقق الأمني من الروبوتات خلال الجلسة.',
            'سياسة الإعلانات الآمنة للعائلة: نحظر النوافذ المنبثقة وإعادة التوجيه وربط الأزرار بالإعلانات، ونفصل أي وحدة إعلانية خارجية مُعتمدة من المالك داخل إطار معزول (Sandbox) مشروط بموافقة التسويق. أي رابط تسويق بالعمولة اختياري يُوضَّح بصراحة للمستخدم.',
          ]
        : [
            'Essential storage (always active): stores interface language, display mode, consent selection, and one-time session human verification.',
            'Strict family-safe advertising policy: popunder/redirect scripts, button-hijacking ads, gambling, betting, dating, and +18 networks are blocked. Any owner-approved external ad unit runs inside a restricted sandboxed iframe gated by marketing consent, and optional affiliate links are always clearly disclosed.',
          ],
    },
    {
      num: '04',
      title: isAr
        ? 'خدمات الطرف الثالث وشفافية إعلانات Google'
        : 'Third-Party Providers & Google Transparency Disclosures',
      body: isAr
        ? 'تعتمد المنصة على خدمات استضافة وسحابة وتقنيات خطوط وإعلانات قياسية من مزوّدي خدمات خارجيين موثوقين (بما في ذلك خدمات Google) وفق سياسات الخصوصية المستقلة لتلك الجهات، ودون الكشف عن أي بنية تشغيلية أو أمنية داخلية خاصة بالمنصة. وفي حال استخدام إعلانات Google أو شركاء الإعلان، قد تُستخدم ملفات تعريف الارتباط لعرض الإعلانات بناءً على الزيارات السابقة؛ ويمكنك دائماً إدارة تفضيلات الإعلانات أو إيقاف التخصيص عبر الروابط الرسمية التالية:'
        : 'The platform relies on standard third-party hosting, web typography, and consent-gated advertising providers (including Google services), governed by their own independent privacy policies. We do not publish internal architectural details that could compromise platform security. Where Google or advertising partners operate, cookies may be used to serve ads based on prior visits. You may manage or opt out of personalized ads through the official links below:',
      links: [
        {
          label: isAr ? 'سياسة خصوصية Google' : 'Google Privacy Policy',
          href: 'https://policies.google.com/privacy',
        },
        {
          label: isAr ? 'كيف تستخدم Google ملفات الإعلانات' : 'Google Ad Technologies',
          href: 'https://policies.google.com/technologies/ads',
        },
        {
          label: isAr ? 'إعدادات إعلانات Google' : 'Google Ad Settings (Opt-Out)',
          href: 'https://adssettings.google.com',
        },
        {
          label: isAr ? 'خيارات إيقاف التخصيص الإعلاني (DAA)' : 'AboutAds Opt-Out Choices',
          href: 'https://www.aboutads.info/choices/',
        },
      ],
    },
    {
      num: '05',
      title: isAr
        ? 'أغراض المعالجة والأساس النظامي'
        : 'Purposes & Lawful Basis',
      body: isAr
        ? 'تُستخدم البيانات للأغراض التالية فقط: (أ) تشغيل الموقع وتخصيص تجربة العرض الأساسية؛ (ب) الرد على استفسارات المستخدمين وطلبات الدعم؛ (ج) حماية المنصة من الأنشطة الآلية والاحتيالية والهجمات؛ (د) تفعيل الإعلانات الاختيارية حصرياً بعد موافقة المستخدم الصريحة؛ (هـ) الامتثال لأي التزام قانوني سارٍ.'
        : 'Information is processed solely to: (a) operate core site functionality; (b) respond to voluntary inquiries; (c) protect the platform from automated abuse and security threats; (d) display optional advertisements strictly upon explicit consent; and (e) comply with applicable legal obligations.',
    },
    {
      num: '06',
      title: isAr
        ? 'الاحتفاظ بالبيانات وحذفها'
        : 'Retention & Deletion',
      body: isAr
        ? 'تُحفظ رسائل الدعم والتواصل للمدة اللازمة فقط للمتابعة والرد أو الوفاء بالمتطلبات التنظيمية، وتُحذف عند زوال الحاجة أو بناءً على طلب موثّق عبر بريد الدعم الرسمي. كما يمكنك مسح تفضيلات المتصفح المحلية في أي وقت من إعدادات جهازك.'
        : 'Support correspondence is retained only for as long as reasonably required to address your request or meet legal obligations, and is deleted upon verified request. Local browser preferences can be cleared anytime through your browser settings.',
    },
    {
      num: '07',
      title: isAr
        ? 'حقوق الخصوصية (GDPR / UK GDPR / CCPA / PDPL)'
        : 'Your Privacy Rights (GDPR, UK GDPR, CCPA & PDPL)',
      body: isAr
        ? `وفقاً للأنظمة المعمول بها في بلد إقامتك، يحق لك طلب الوصول إلى بيانات مراسلاتك، أو تصحيحها، أو حذفها، أو سحب موافقتك على الإعلانات الاختيارية في أي وقت، مع التأكيد أن منصة Family Apps لا تبيع بيانات المستخدمين الشخصية لأي طرف ثالث. تُرسل الطلبات الموثّقة إلى ${LEGAL_CONTACT_EMAIL} وتُراجع خلال مدة معقولة.`
        : `Depending on your jurisdiction, you have the right to request access, correction, or deletion of your inquiry records and to withdraw optional advertising consent at any time. Family Apps does not sell personal information. Verified requests sent to ${LEGAL_CONTACT_EMAIL} are reviewed promptly.`,
    },
    {
      num: '08',
      title: isAr
        ? 'أمن المعلومات والتحفظ الأمني'
        : 'Information Security Standards',
      body: isAr
        ? 'تعتمد المنصة إجراءات أمنية وتقنية مناسبة لحماية البيانات والحد من الوصول غير المصرح به والنشاط الآلي الضار. ونظراً لطبيعة الإنترنت التي لا تسمح بضمان حماية مطلقة بنسبة 100%، نرجو عدم إرسال كلمات المرور أو البيانات المصرفية أو المستندات السرية عبر نماذج التواصل العامة.'
        : 'The platform applies appropriate administrative and technical safeguards to deter unauthorized access and automated abuse. Because no online channel can guarantee absolute security, please do not submit passwords, financial credentials, or highly sensitive documents via public contact forms.',
    },
    {
      num: '09',
      title: isAr
        ? 'خصوصية الأطفال (COPPA والحدود العمرية)'
        : 'Children’s Privacy',
      body: isAr
        ? `لا تجمع منصة Family Apps عن عمد أي بيانات شخصية من الأطفال دون سن 13 عاماً (أو السن النظامية المعتمدة في بلد الإقامة). وفي حال تبيّن إرسال بيانات طفل دون إذن ولي الأمر، يُرجى مراسلتنا فوراً على ${LEGAL_CONTACT_EMAIL} لاتخاذ إجراءات الحذف.`
        : `Family Apps does not knowingly collect personal information from children under 13 (or the higher consent age in your country). If you believe a child has submitted information without parental permission, notify us at ${LEGAL_CONTACT_EMAIL} for prompt deletion.`,
    },
    {
      num: '10',
      title: isAr
        ? 'تحديثات السياسة وسريانها'
        : 'Policy Revisions & Effective Date',
      body: isAr
        ? `قد تخضع هذه السياسة للمراجعة والتحديث لمواكبة التطورات التقنية والتنظيمية. تُنشر التعديلات على هذه الصفحة مع تحديث رقم الإصدار وتاريخ السريان (الإصدار ${CURRENT_POLICY_VERSION} — ${POLICY_EFFECTIVE_DATE_AR})، وتُعاد مطالبة المستخدم بالموافقة عند إجراء تغييرات جوهرية.`
        : `This policy may be updated periodically to reflect technical or regulatory developments. Updates are published on this page with an updated version and effective date (Revision ${CURRENT_POLICY_VERSION} — ${POLICY_EFFECTIVE_DATE_EN}), and material changes prompt renewed consent.`,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--fa-bg)] text-[var(--fa-text)] pb-24 transition-colors duration-300">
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
                ? 'سياسة الخصوصية وحماية البيانات'
                : 'Privacy & Data Protection Policy')}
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
                ? `إفصاح قانوني واضح يبيّن التزام منصة Family Apps بحماية خصوصية المستخدم وتنظيم الإعلانات المشروطة بالموافقة وحقوق البيانات، محدّث وسارٍ اعتباراً من ${POLICY_EFFECTIVE_DATE_AR}.`
                : `A clear, compliant policy outlining how Family Apps safeguards user privacy, manages consent-gated advertising, and honors data rights, effective ${POLICY_EFFECTIVE_DATE_EN}.`}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--fa-muted)] pt-1">
            <span className="tabular-nums font-semibold text-[var(--fa-text)]">
              {isAr ? `الإصدار: ${CURRENT_POLICY_VERSION}` : `Revision: ${CURRENT_POLICY_VERSION}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isAr ? `الاعتماد والتحديث: ${POLICY_EFFECTIVE_DATE_AR}` : `Effective & Updated: ${POLICY_EFFECTIVE_DATE_EN}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--fa-primary)] font-semibold">
              {isAr ? 'سارية ومعتمدة' : 'Active Policy'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {onOpenConsent && (
              <button
                type="button"
                onClick={onOpenConsent}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer"
              >
                {isAr ? 'إدارة الموافقة وملفات الارتباط' : 'Manage Consent & Cookies'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenTerms}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-primary)] transition-colors cursor-pointer"
            >
              {isAr ? 'قراءة شروط الاستخدام (2027)' : 'Read Terms of Use (2027)'}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Four Privacy & Protection Pillars */}
      <section className="border-b border-[var(--fa-border)] py-9 sm:py-14">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <h2 className="font-display text-xl sm:text-2xl font-bold">
            {isAr ? 'المبادئ الأساسية للخصوصية والأمان' : 'Core Privacy & Security Pillars'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {pillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.22, delay: idx * 0.04 }}
                  className="rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-6 space-y-3 hover:border-[var(--fa-primary)]/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[var(--fa-bg-alt)] border border-[var(--fa-border-strong)]/45 flex items-center justify-center text-[var(--fa-primary)]">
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

      {/* Privacy Articles */}
      <section className="py-9 sm:py-16">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
          {articles.map((sec, idx) => (
            <motion.article
              key={sec.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.15) }}
              className="rounded-2xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-5 sm:p-7 space-y-3"
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-base sm:text-xl font-bold text-[var(--fa-accent)] shrink-0 pt-0.5 tabular-nums">
                  {sec.num}.
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--fa-text)] leading-snug">
                  {sec.title}
                </h2>
              </div>
              <p className="text-sm sm:text-[15px] text-[var(--fa-muted)] leading-[1.85]">
                {sec.body}
              </p>
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 pt-2 border-t border-[var(--fa-border)]/70">
                  {sec.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-sm leading-[1.8] text-[var(--fa-text)]/90"
                    >
                      <span aria-hidden="true" className="text-[var(--fa-accent)] font-bold mt-0.5 shrink-0">
                        •
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
              {sec.links && sec.links.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[var(--fa-border)]/70 text-xs font-semibold text-[var(--fa-primary)]">
                  {sec.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              )}
            </motion.article>
          ))}

          {/* Official Family Apps Support & Ratification Box (zero personal name or personal email) */}
          <div className="p-5 sm:p-7 rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] space-y-4">
            <h3 className="font-display text-lg font-bold">
              {isAr ? 'الاعتماد الرسمي وقناة الخصوصية والدعم' : 'Official Ratification & Privacy Support'}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--fa-muted)]">
              {isAr
                ? '«تلتزم منصة Family Apps بحماية خصوصية المستخدم وتنظيم الإعلانات الاختيارية بموافقة صريحة دون الإفصاح عن التفاصيل التشغيلية الداخلية.»'
                : '“Family Apps commits to protecting user privacy and gating optional advertising behind explicit consent without exposing internal operational architecture.”'}
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-[var(--fa-border)]">
              <div>
                <span className="font-bold text-base sm:text-lg block text-[var(--fa-primary)]">Family Apps</span>
                <span className="text-xs text-[var(--fa-muted)] block">
                  {isAr ? 'فريق الخصوصية والدعم الفني الرسمي' : 'Official Privacy & Support Team'}
                </span>
                <a
                  href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                  dir="ltr"
                  className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fa-primary)] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{LEGAL_CONTACT_EMAIL}</span>
                </a>
              </div>
              <div className="text-xs text-[var(--fa-primary)] flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? `معتمدة ومحدّثة في ${POLICY_EFFECTIVE_DATE_AR} (v${CURRENT_POLICY_VERSION})`
                    : `Ratified & Updated ${POLICY_EFFECTIVE_DATE_EN} (v${CURRENT_POLICY_VERSION})`}
                </span>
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
