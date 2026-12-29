import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  Scale,
  ShieldAlert,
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

interface TermsOfServicePageProps {
  lang: Language;
  onBackToHome: () => void;
  onOpenPrivacy: () => void;
  onOpenAbout: () => void;
  onOpenConsent?: () => void;
}

interface LegalArticle {
  num: string;
  title: string;
  body: string;
  bullets?: string[];
  warning?: boolean;
}

export const TermsOfServicePage: React.FC<TermsOfServicePageProps> = ({
  lang,
  onBackToHome,
  onOpenPrivacy,
  onOpenAbout,
  onOpenConsent,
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

  const articles: LegalArticle[] = [
    {
      num: '01',
      title: isAr
        ? 'القبول الملزم والأهلية القانونية وسريان الشروط'
        : 'Binding Acceptance, Legal Capacity & Effective Date',
      body: isAr
        ? `تُشكّل هذه الشروط والأحكام («الاتفاقية») عقداً ملزماً بينك وبين منصة Family Apps (المؤسَّسة في يناير 2026). يسري هذا الإصدار (${CURRENT_POLICY_VERSION}) اعتباراً من ${POLICY_EFFECTIVE_DATE_AR}. بدخولك إلى الموقع أو تصفحك لأي صفحة أو تنزيلك لأي تطبيق من قنواتنا الرسمية، فإنك تقرّ بأهليتك القانونية للموافقة على هذه الشروط وبالالتزام الكامل بجميع بنودها. إذا كنت دون السن القانونية المحددة في بلدك، فلا يجوز لك الاستخدام إلا بموافقة ولي الأمر القانوني وإشرافه. إذا لم توافق على أي بند، يتوجّب عليك التوقف فوراً عن استخدام المنصة.`
        : `These Terms of Use (“Agreement”) constitute a binding agreement between you and the Family Apps platform (established January 2026). Revision ${CURRENT_POLICY_VERSION} takes effect in ${POLICY_EFFECTIVE_DATE_EN}. By accessing this website, browsing its documentation, or obtaining any application through our official channels, you affirm that you possess the legal capacity to enter into this Agreement and agree to comply strictly with all terms herein. If you are below the age of digital consent in your jurisdiction, you may only use this platform with verifiable parental or guardian supervision. If you do not agree, you must discontinue use immediately.`,
    },
    {
      num: '02',
      title: isAr
        ? 'نطاق المنصة والشفافية في حالة المشاريع'
        : 'Platform Scope & Honest Project Status Disclosures',
      body: isAr
        ? 'تعرض Family Apps مجموعة من التطبيقات الرقمية والوثائق الرسمية وتفصل بشكل صريح بين ثلاثة تصنيفات: (أ) تطبيقات «منشورة رسمياً» ومتاحة عبر روابط معتمدة، و(ب) مشاريع «قيد التطوير» غير مكتملة وقد تتغير خصائصها، و(ج) أفكار ومبادرات «مخطط لها» لا تمثل تعهداً ملزماً بتاريخ إطلاق محدد أو بميزات نهائية.'
        : 'Family Apps publishes documentation and software catalog listings clearly distinguishing between: (a) officially published applications available through verified links; (b) active projects in development whose features may evolve; and (c) planned initiatives that do not represent a binding commitment to specific release dates or final specifications.',
    },
    {
      num: '03',
      title: isAr
        ? 'الترخيص المحدود وقنوات التوزيع المعتمدة'
        : 'Limited License & Authorized Distribution Channels',
      body: isAr
        ? 'يُمنح المستخدم ترخيصاً شخصياً، غير حصري، غير قابل للتحويل، وقابلاً للإلغاء لاستخدام التطبيقات المنشورة للأغراض المشروعة فقط ووفق الشروط المرفقة بكل تطبيق. تنحصر قنوات التوزيع الرسمية في الروابط المعلنة داخل صفحة كل تطبيق على هذا الموقع أو المتاجر الرسمية المعتمدة. لا تتحمل Family Apps أي مسؤولية عن النسخ المعدّلة أو المرفوعة في مواقع أو مجموعات غير رسمية.'
        : 'Users receive a limited, personal, non-exclusive, non-transferable, and revocable license to use officially published applications solely for lawful purposes. Authorized distribution is strictly limited to links displayed on each application’s official page or approved app stores. Family Apps bears zero responsibility for modified, mirrored, or repackaged files obtained from unofficial sources.',
    },
    {
      num: '04',
      title: isAr
        ? 'الملكية الفكرية وحماية العلامة التجارية'
        : 'Intellectual Property & Brand Protection',
      body: isAr
        ? 'تُعد جميع أسماء العلامات (بما فيها Family Apps وتطبيق وِرد WIRD وبقية المشاريع)، والشعارات، والرسوم، والخلفيات المخصصة، والنصوص، واللقطات الرسمية، والشفرات البرمجية، والتنظيم التصميمي ملكيةً فكريةً حصرية ومحفوظة لمنصة Family Apps بموجب قوانين حقوق المؤلف والملكية الفكرية المعمول بها، ما لم يُنص صراحة على خلاف ذلك بالنسبة للمكونات مفتوحة المصدر. يُحظر نسخ أي عنصر أو إعادة نشره أو استغلاله تجارياً أو الادعاء بملكيته دون إذن كتابي مسبق.'
        : 'All trademarks, brand identifiers (including Family Apps, WIRD, and listed portfolio titles), visual assets, custom backgrounds, editorial texts, authentic screenshots, source code, and UI design remain the exclusive intellectual property of Family Apps, protected under applicable copyright and intellectual property laws (excluding explicitly attributed third-party open-source components). Unauthorized copying, commercial reuse, redistribution, or misrepresentation is strictly prohibited without prior written consent.',
    },
    {
      num: '05',
      title: isAr
        ? 'السلوك المحظور وحماية الأنظمة والإعلانات'
        : 'Prohibited Conduct, Security & Ad-Integrity Rules',
      warning: true,
      body: isAr
        ? 'يُحظر حظراً باتاً ومشدداً على أي مستخدم أو طرف ثالث القيام بأي من الأفعال التالية، ويترتب على مخالفتها الحظر الفوري والملاحقة القانونية عند الاقتضاء:'
        : 'You are strictly prohibited from engaging in any of the following activities. Violations may result in immediate access termination and legal remedies where applicable:',
      bullets: isAr
        ? [
            'الهندسة العكسية أو فك التشفير أو تفكيك ملفات التطبيقات أو محاولة استخراج الشفرة المصدرية أو تعديل حزم التطبيقات الرسمية وإعادة نشرها.',
            'تجاوز أنظمة التحقق البشري أو استخدام برامج الكشط الآلي (Scraping) أو البوتات أو أدوات الهجوم لحجب الخدمة (DDoS) أو اختبار الاختراق دون تفويض كتابي صريح.',
            'ممارسة أي نقر احتيالي أو غير صالح أو تحفيزي على الوحدات الإعلانية، أو تضليل المستخدمين للنقر عليها، التزاماً بسياسات شبكات الإعلان وGoogle.',
            'انتحال صفة منصة Family Apps أو إدارتها، أو إرسال بيانات كاذبة أو رسائل مزعجة (Spam) أو برمجيات خبيثة عبر نماذج التواصل.',
            'استخدام الموقع أو أي تطبيق في أنشطة مخالفة للأنظمة واللوائح المعمول بها أو منتهكة لحقوق الآخرين أو محرّضة على الضرر أو الاحتيال.',
          ]
        : [
            'Reverse-engineering, decompiling, disassembling, altering, or repackaging official applications or attempting to extract protected source code.',
            'Bypassing human-verification safeguards or deploying automated scrapers, bots, DDoS attacks, vulnerability scanners, or unauthorized intrusion attempts.',
            'Generating invalid, fraudulent, incentivized, or automated ad clicks or impressions, strictly complying with Google and partner advertising policies.',
            'Impersonating Family Apps or its administration, or submitting malicious payloads, spam, or fabricated claims through official forms.',
            'Using the platform or any application for unlawful, fraudulent, defamatory, infringing, or harmful conduct violating applicable laws.',
          ],
    },
    {
      num: '06',
      title: isAr
        ? 'خدمات الطرف الثالث والروابط والإعلانات الخارجية'
        : 'Third-Party Services & External Advertisements',
      body: isAr
        ? 'تعتمد المنصة على خدمات تقنية قياسية من مزوّدين خارجيين موثوقين (بما فيها خدمات Google) دون الإفصاح عن تفاصيل بنيتها الداخلية، كما تتيح عرض وحدات إعلانية من أطراف ثالثة فقط بعد موافقتك الصريحة عبر شريط الموافقة. تخضع الخدمات والروابط الخارجية لشروط وسياسات الخصوصية الخاصة بمزوديها المستقلين، ولا تصادق Family Apps على محتوى المواقع المعلِنة ولا تتحمل أي مسؤولية عن تعاملاتك معها.'
        : 'This platform utilizes standard third-party technical providers (including Google services) and may display third-party advertising units strictly after your explicit consent via the Consent Banner. External links, advertisers, and third-party services are governed by their own independent terms and privacy policies; Family Apps does not endorse external destinations and assumes no liability for third-party content or transactions.',
    },
    {
      num: '07',
      title: isAr
        ? 'الخصوصية وإدارة الموافقة على البيانات'
        : 'Privacy, Cookies & Consent Governance',
      body: isAr
        ? 'يخضع جمع البيانات ومعالجتها وتفضيلات التخزين المحلي وإلغاء الموافقة لوثيقة «سياسة الخصوصية وحماية البيانات» (الإصدار 2027.1)، والتي تُعد جزءاً لا يتجزأ من هذه الشروط. يمكنك في أي وقت قبول أو رفض الإعلانات الاختيارية عبر شريط الموافقة أو رابط «إدارة الموافقة والخصوصية» أسفل كل صفحة.'
        : 'Data handling, browser storage, third-party disclosures, and consent withdrawal are governed by our Privacy & Data Protection Policy (Revision 2027.1), which forms an integral part of this Agreement. You may accept or decline optional advertising at any time via the Consent Banner or the footer Consent Preferences control.',
    },
    {
      num: '08',
      title: isAr
        ? 'الرسائل والمقترحات المرسلة طوعياً'
        : 'Voluntary Inquiries & User Submissions',
      body: isAr
        ? 'بإرسالك لأي استفسار أو ملاحظة فنية أو اقتراح عبر نموذج التواصل الرسمي، فإنك تقرّ بصحة البيانات التي تقدمها وبحقك في إرسالها، وبخلوّها من أي محتوى مخالف أو سري يخص طرفاً آخر. تلتزم المنصة بمعالجة بياناتك الشخصية وفق سياسة الخصوصية، بينما تبقى المقترحات العامة لتطوير الميزات غير سرية وغير ملزمة بأي تعويض ما لم يُتفق كتابياً على خلاف ذلك.'
        : 'By submitting an inquiry, bug report, or feedback via our official contact form, you represent that the information provided is accurate and lawful and does not violate third-party rights. Personal contact details are protected under our Privacy Policy, while unsolicited general feature ideas are treated as non-confidential and non-compensable unless otherwise agreed in writing.',
    },
    {
      num: '09',
      title: isAr
        ? 'إخلاء المسؤولية عن الضمانات (كما هي — AS IS)'
        : 'Disclaimer of Warranties (“AS IS” & “AS AVAILABLE”)',
      body: isAr
        ? 'تُقدَّم هذه المنصة وجميع تطبيقاتها ومحتواها «كما هي» و«حسب التوافر» دون أي ضمانات صريحة أو ضمنية، بما في ذلك على سبيل المثال لا الحصر ضمانات القابلية للتسويق، أو الملاءمة لغرض محدد، أو استمرارية العمل دون انقطاع، أو الخلو المطلق من الأخطاء التقنية. ويتحمل المستخدم كامل مسؤولية التحقق من توافق أي تطبيق مع جهازه قبل التثبيت.'
        : 'To the fullest extent permitted by law, this platform, its applications, and all content are provided strictly “AS IS” and “AS AVAILABLE,” without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, uninterrupted availability, or absolute error-free operation. You assume full responsibility for verifying device compatibility prior to installation.',
    },
    {
      num: '10',
      title: isAr
        ? 'تحديد المسؤولية القانونية والتعويض'
        : 'Limitation of Liability & Indemnification',
      body: isAr
        ? 'إلى أقصى حد يجيزه القانون المعمول به، لا تتحمل منصة Family Apps أو إدارتها أي مسؤولية عن أي أضرار غير مباشرة أو عرضية أو تبعية أو خاصة أو فقدان للبيانات أو الأرباح أو تعطل الأجهزة ناشئ عن استخدام الموقع أو التطبيقات أو تعذّر الوصول إليها أو عن أي محتوى خارجي أو إعلانات طرف ثالث. كما توافق على تعويض المنصة وإبراء ذمتها من أي مطالبات أو خسائر أو نفقات ناتجة عن مخالفتك الصريحة لهذه الشروط أو تعدّيك على حقوق الغير.'
        : 'To the maximum extent permitted by applicable law, neither Family Apps nor its management shall be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of data, revenue, or device functionality arising from your access to, use of, or inability to use the platform, applications, or third-party links/advertisements. You agree to defend, indemnify, and hold harmless Family Apps from claims, liabilities, or damages resulting from your breach of these Terms or violation of third-party rights.',
    },
    {
      num: '11',
      title: isAr
        ? 'التعليق والإنهاء وتعديل الشروط'
        : 'Suspension, Termination & Modifications',
      body: isAr
        ? 'تحتفظ Family Apps بحقها الكامل في تعديل هذه الشروط أو تحديث أي تطبيق أو إيقاف أي خدمة مؤقتاً أو نهائياً متى دعت الضرورة الفنية أو القانونية أو التنظيمية، مع نشر تاريخ السريان الجديد على هذه الصفحة وإعادة تفعيل شريط الموافقة عند إجراء تغييرات جوهرية. كما يجوز للمنصة تقييد أو منع وصول أي طرف ينتهك هذه الشروط دون إشعار مسبق.'
        : 'Family Apps reserves the absolute right to update these Terms, modify features, or suspend/discontinue any page or application as technically or legally warranted, updating the effective date on this page and prompting renewed consent for material revisions. We may restrict or terminate access immediately without prior notice for conduct violating this Agreement.',
    },
    {
      num: '12',
      title: isAr
        ? 'القابلية للفصل وتسوية المنازعات والتواصل القانوني'
        : 'Severability, Dispute Resolution & Official Support Contact',
      body: isAr
        ? `إذا تبيّن بطلان أي بند من بنود هذه الاتفاقية أو عدم قابليته للتنفيذ بقرار جهة قضائية مختصة، يبقى سائر البنود سارياً ونافذاً بكامل أثره. ولا يُعد عدم ممارسة أي حق تنازلاً عنه. في حال نشوء أي استفسار أو نزاع، يُلتزم أولاً بمحاولة التسوية الودية المباشرة عبر بريد الدعم الرسمي المعتمد (${LEGAL_CONTACT_EMAIL}) قبل اللجوء لأي إجراء رسمي آخر، وتُفسّر هذه الشروط بما يتفق مع القوانين المعمول بها دون المساس بالحقوق النظامية الإلزامية للمستهلك.`
        : `If any provision of this Agreement is held invalid or unenforceable by a competent authority, the remaining provisions shall continue in full force and effect. Failure to enforce any provision does not constitute a waiver. Before initiating formal proceedings, any dispute or legal notice should first be raised in good faith via ${LEGAL_CONTACT_EMAIL} for amicable resolution, subject to applicable laws and mandatory consumer protections.`,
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
            <span>{isAr ? 'الوثيقة القانونية الملزمة لشروط الاستخدام' : 'Binding Terms of Use Agreement'}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
            {customTermsTitle ||
              (isAr ? 'شروط وأحكام استخدام منصة Family Apps' : 'Family Apps Terms of Use & Legal Policy')}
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
                ? `وثيقة شروط وأحكام صارمة ومنظّمة وفق معايير الشفافية وحماية الحقوق وضوابط خدمات Google والإعلانات الرقمية، سارية اعتباراً من ${POLICY_EFFECTIVE_DATE_AR}.`
                : `Comprehensive terms of use engineered for legal clarity, intellectual property protection, and alignment with Google platform and advertising standards, effective ${POLICY_EFFECTIVE_DATE_EN}.`}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--fa-muted)] pt-1">
            <span className="tabular-nums font-semibold text-[var(--fa-text)]">
              {isAr ? `الإصدار: ${CURRENT_POLICY_VERSION}` : `Revision: ${CURRENT_POLICY_VERSION}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isAr ? `تاريخ السريان والتحديث: ${POLICY_EFFECTIVE_DATE_AR}` : `Effective & Updated: ${POLICY_EFFECTIVE_DATE_EN}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--fa-primary)] font-semibold">
              {isAr ? 'معتمدة وسارية' : 'Active & Enforced'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {onOpenConsent && (
              <button
                type="button"
                onClick={onOpenConsent}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] hover:bg-[var(--fa-primary-deep)] transition-colors cursor-pointer"
              >
                {isAr ? 'إدارة الموافقة على الشروط' : 'Manage Consent Preferences'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg)] px-4 text-xs font-semibold text-[var(--fa-text)] hover:border-[var(--fa-primary)] transition-colors cursor-pointer"
            >
              {isAr ? 'قراءة سياسة الخصوصية (2027)' : 'Read Privacy Policy (2027)'}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Google Policy Compliance Highlight */}
      <section className="py-6 sm:py-8">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-bg-alt)]/75 p-5 sm:p-6 flex items-start gap-3.5">
            <ShieldAlert className="w-5 h-5 shrink-0 text-[var(--fa-accent)] mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-[var(--fa-text)]/90">
              <p className="font-semibold text-[var(--fa-text)]">
                {isAr ? 'إفصاح التوافق مع سياسات Google' : 'Google Policy Alignment Notice'}
              </p>
              <p className="text-[var(--fa-muted)]">
                {isAr
                  ? 'تلتزم Family Apps بسياسات Google للشفافية وحماية المستخدم وجودة الإعلانات. يمكنك الاطلاع مباشرة على شروط Google وسياسات تقنيات الإعلان عبر الروابط الرسمية أدناه.'
                  : 'Family Apps maintains strict alignment with Google user-transparency, safety, and advertising policies. Review Google’s official terms and ad technology disclosures below.'}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs font-semibold text-[var(--fa-primary)]">
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>{isAr ? 'شروط خدمة Google' : 'Google Terms of Service'}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                <a
                  href="https://policies.google.com/technologies/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>{isAr ? 'سياسات إعلانات Google' : 'Google Advertising Policies'}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Articles */}
      <section className="py-4 sm:py-8">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
          {articles.map((sec, idx) => (
            <motion.article
              key={sec.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.15) }}
              className={`rounded-2xl border p-5 sm:p-7 space-y-3 transition-colors ${
                sec.warning
                  ? 'border-[var(--fa-border-strong)] bg-[var(--fa-surface)] shadow-[0_10px_30px_-22px_rgba(184,147,72,0.35)]'
                  : 'border-[var(--fa-border)] bg-[var(--fa-surface)] hover:border-[var(--fa-primary)]/45'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="font-mono text-base sm:text-xl font-bold text-[var(--fa-accent)] shrink-0 pt-0.5 tabular-nums">
                  {sec.num}.
                </span>
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--fa-text)] leading-snug">
                    {sec.title}
                  </h2>
                  {sec.warning && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--fa-accent)]">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      {isAr ? 'تشديد قانوني' : 'Strictly Enforced'}
                    </span>
                  )}
                </div>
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
            </motion.article>
          ))}

          {/* Official Family Apps Ratification Box (zero personal name or personal email) */}
          <div className="p-5 sm:p-7 rounded-2xl border border-[var(--fa-border-strong)] bg-[var(--fa-surface)] space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--fa-text)]">
              {isAr ? 'الاعتماد الرسمي وتنويه قانوني' : 'Official Ratification & Legal Notice'}
            </h3>
            <p className="text-sm text-[var(--fa-muted)] leading-relaxed">
              {isAr
                ? 'أُعدّت هذه الوثيقة واعْتُمدت بإدارة منصة Family Apps لتوضيح القواعد الملزمة للاستخدام وحماية الحقوق والامتثال للشفافية الرقمية. لا تُعد هذه الوثيقة استشارة قانونية متخصصة في اختصاص قضائي بعينه، وتحتفظ الإدارة بحق مراجعتها وتحديثها عند صدور متطلبات تنظيمية جديدة.'
                : 'Ratified by Family Apps management to establish clear, enforceable usage rules and user-transparency safeguards. This document does not constitute formal legal advice for a specific jurisdiction and may be updated as regulatory requirements evolve.'}
            </p>
            <div className="pt-4 border-t border-[var(--fa-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <span className="font-bold text-base sm:text-lg text-[var(--fa-primary)] block">Family Apps</span>
                <span className="text-xs text-[var(--fa-muted)] block">
                  {isAr ? 'إدارة المنصة والدعم الفني الرسمي' : 'Platform Administration & Official Support'}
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
              <div className="inline-flex items-center gap-1.5 text-xs text-[var(--fa-primary)] font-semibold">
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
