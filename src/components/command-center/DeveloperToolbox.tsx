import React from 'react';
import {
  Activity,
  AppWindow,
  ArrowRight,
  BarChart3,
  BookOpen,
  CloudUpload,
  HardDrive,
  Inbox,
  Layers,
  LayoutGrid,
  Palette,
  Settings2,
  Sparkles,
  StickyNote,
  Wrench,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type { CommandTabId } from '../../types/commandCenter';

interface DeveloperToolboxProps {
  lang: Language;
  appsCount: number;
  newInquiriesCount: number;
  notesCount: number;
  onSelectTab: (tab: CommandTabId) => void;
  onOpenVisualStudioOnSite: () => void;
  onSyncStarterCatalog: () => Promise<void>;
  onCopyPrivatePortalUrl: () => void;
}

export const DeveloperToolbox: React.FC<DeveloperToolboxProps> = ({
  lang,
  appsCount,
  newInquiriesCount,
  notesCount,
  onSelectTab,
  onOpenVisualStudioOnSite,
  onSyncStarterCatalog,
  onCopyPrivatePortalUrl,
}) => {
  const isAr = lang === 'ar';

  const groups: Array<{
    titleEn: string;
    titleAr: string;
    tools: Array<{
      titleEn: string;
      titleAr: string;
      descEn: string;
      descAr: string;
      meta?: string;
      Icon: React.ComponentType<{ size?: number; className?: string }>;
      onClick: () => void;
    }>;
  }> = [
    {
      titleEn: 'Ecosystem & Application Management',
      titleAr: 'إدارة المنظومة والتطبيقات',
      tools: [
        {
          titleEn: 'Applications Directory CRUD',
          titleAr: 'إدارة سجل التطبيقات',
          descEn: 'Create, edit, stage, feature, and configure release links.',
          descAr: 'إنشاء وتعديل التطبيقات، مراحلها، وروابط التحميل الرسمية.',
          meta: `${appsCount} ${isAr ? 'تطبيقات' : 'apps'}`,
          Icon: AppWindow,
          onClick: () => onSelectTab('catalog'),
        },
        {
          titleEn: 'Vercel Blob Releases',
          titleAr: 'مستودع ملفات Blob',
          descEn: 'Upload packages, browse stored artifacts, or batch import.',
          descAr: 'رفع الحزم والصور، تصفح الملفات، والاستيراد السريع للكتالوج.',
          Icon: HardDrive,
          onClick: () => onSelectTab('blob'),
        },
        {
          titleEn: 'Visitor Inquiries Inbox',
          titleAr: 'صندوق رسائل الزوار',
          descEn: 'Read private messages, triage statuses, and reply by email.',
          descAr: 'مراجعة استفسارات الزوار وتصنيف حالتها والرد المباشر.',
          meta: newInquiriesCount > 0 ? `${newInquiriesCount} new` : undefined,
          Icon: Inbox,
          onClick: () => onSelectTab('inquiries'),
        },
        {
          titleEn: 'Real Traffic Analytics',
          titleAr: 'تحليلات الزوار الفعلية',
          descEn: '30-day session telemetry, app views, and language share.',
          descAr: 'بيانات الزيارات اليومية، معاينات التطبيقات، ونسب اللغة.',
          Icon: BarChart3,
          onClick: () => onSelectTab('analytics'),
        },
      ],
    },
    {
      titleEn: 'Website & Content Publishing',
      titleAr: 'إدارة المحتوى والموقع العام',
      tools: [
        {
          titleEn: 'Executive CMS (Articles & Reviews)',
          titleAr: 'المقالات والتقييمات (CMS)',
          descEn: 'Publish ecosystem updates and manage curated app reviews.',
          descAr: 'تحرير ونشر المقالات الرسمية وتقييمات التطبيقات.',
          Icon: BookOpen,
          onClick: () => onSelectTab('cms'),
        },
        {
          titleEn: 'Live Public Visual Studio',
          titleAr: 'استوديو الألوان الحي على الموقع',
          descEn: 'Jump directly onto the public site with live palette & motion editing.',
          descAr: 'الانتقال مباشرة للموقع العام مع تفعيل محرر التصميم الحي.',
          Icon: Sparkles,
          onClick: onOpenVisualStudioOnSite,
        },
        {
          titleEn: 'Portal Link & Banners',
          titleAr: 'الرابط الخاص وشريط الإعلانات',
          descEn: 'Configure global announcement banner, sponsorship, and metadata.',
          descAr: 'ضبط شريط الإعلان العام، الرعاية الموثوقة، وإعدادات البوابة.',
          Icon: Settings2,
          onClick: () => onSelectTab('settings'),
        },
      ],
    },
    {
      titleEn: 'Creative Studio & Personalization',
      titleAr: 'الاستوديو الإبداعي والتخصيص الشامل',
      tools: [
        {
          titleEn: 'Family Apps Visual Studio',
          titleAr: 'استوديو التصميم البصري (صفحة/قسم/مكون)',
          descEn: 'Live hierarchy editor for 15 pages, 14 sections, 13 component types & style transfer.',
          descAr: 'تحرير كل صفحة وقسم ومكون مع محاكاة الشاشات ونقل الأنماط الانتقائي.',
          Icon: LayoutGrid,
          onClick: () => onSelectTab('visual_studio'),
        },
        {
          titleEn: 'Color Lab Pro (26 Tokens)',
          titleAr: 'مختبر الألوان الاحترافي',
          descEn: '26 color tokens, HEX/RGB/HSL editors, WCAG contrast audit, harmonies & Day/Night AI-free suggester.',
          descAr: '٢٦ متغير لوني، فحص التباين، التناغمات اللونية واقتراح لوحات كاملة.',
          Icon: Palette,
          onClick: () => onSelectTab('color_lab'),
        },
        {
          titleEn: 'Motion Studio Extreme',
          titleAr: 'مختبر الحركة المتقدم',
          descEn: '20 ambient engines, 16 transitions, 15 interactive effects, layer stack & 9-track timeline.',
          descAr: '٢٠ محرك خلفية، ١٦ انتقالاً، ١٥ تأثيراً تفاعلياً، طبقات ومخطط زمني.',
          Icon: Sparkles,
          onClick: () => onSelectTab('motion'),
        },
        {
          titleEn: 'Profiles, Surprise Me & Sandbox',
          titleAr: 'الملفات، فاجئني وبيئة التجارب',
          descEn: '10 complete profiles, Surprise Me, 8-style variations, checkpoints & favorites.',
          descAr: '١٠ ملفات عمل، فاجئني، ٨ تنويعات إبداعية، نقاط الحفظ والمفضلة.',
          Icon: Layers,
          onClick: () => onSelectTab('profiles_hub'),
        },
        {
          titleEn: 'Appearance & Layout Lab',
          titleAr: 'مختبر المظهر وترتيب الويدجت',
          descEn: 'Light/Dark polarity, accents, density, widget order, personalization & performance.',
          descAr: 'الألوان، كثافة العرض، ترتيب الويدجت، الترحيب الشخصي والأداء.',
          Icon: LayoutGrid,
          onClick: () => onSelectTab('appearance'),
        },
        {
          titleEn: 'Private Developer Notes',
          titleAr: 'ملاحظات المطور الخاصة',
          descEn: 'Store engineering notes, session reminders, and checklists.',
          descAr: 'تدوين الملاحظات الهندسية وقوائم المهام الخاصة بحسابك.',
          meta: `${notesCount} ${isAr ? 'ملاحظات' : 'notes'}`,
          Icon: StickyNote,
          onClick: () => onSelectTab('notes'),
        },
        {
          titleEn: 'Activity Audit Timeline',
          titleAr: 'سجل النشاط الفعلي',
          descEn: 'Inspect persisted real actions committed in this workspace.',
          descAr: 'متابعة التعديلات الحقيقية المسجلة داخل مركز القيادة.',
          Icon: Activity,
          onClick: () => onSelectTab('activity'),
        },
      ],
    },
    {
      titleEn: 'Direct Maintenance Utilities',
      titleAr: 'أدوات الصيانة السريعة',
      tools: [
        {
          titleEn: 'Sync Starter Catalog to Firestore',
          titleAr: 'مزامنة الكتالوج المبدئي للسحابة',
          descEn: 'Push the baseline applications catalog safely into Firestore.',
          descAr: 'رفع التطبيقات الأساسية إلى قاعدة بيانات Firestore عند الحاجة.',
          Icon: CloudUpload,
          onClick: () => void onSyncStarterCatalog(),
        },
        {
          titleEn: 'Copy Private Portal URL',
          titleAr: 'نسخ رابط بوابة المالك الخاص',
          descEn: 'Copy the hidden ?portal=owner link to your clipboard.',
          descAr: 'نسخ الرابط السريع لبوابة الإدارة الخاصة للحافظة.',
          Icon: Palette,
          onClick: onCopyPrivatePortalUrl,
        },
      ],
    },
  ];

  return (
    <div data-testid="developer-toolbox" className="space-y-6">
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-1">
        <div className="flex items-center gap-2">
          <Wrench size={18} className="text-[var(--cmd-accent)]" />
          <h2 className="font-display text-xl sm:text-2xl font-semibold">
            {isAr ? 'صندوق أدوات المطور الشامل' : 'Developer Toolbox'}
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
          {isAr
            ? 'وصول سريع ومصنف لكل الأنظمة والأدوات التشغيلية الحقيقية داخل Family Apps.'
            : 'Categorized direct launcher for every real operational subsystem across Family Apps.'}
        </p>
      </div>

      {groups.map((grp) => (
        <section key={grp.titleEn} className="space-y-3">
          <h3 className="font-semibold text-sm text-[var(--cmd-muted)] px-1">
            {isAr ? grp.titleAr : grp.titleEn}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {grp.tools.map((tool) => (
              <button
                key={tool.titleEn}
                type="button"
                onClick={tool.onClick}
                className="text-start rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4.5 hover:border-[var(--cmd-accent)] transition-all cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--cmd-bg)] border border-[var(--cmd-border)] text-[var(--cmd-primary)]">
                    <tool.Icon size={16} />
                  </div>
                  <div className="flex items-center gap-2">
                    {tool.meta && (
                      <span className="text-[11px] font-mono text-[var(--cmd-accent)] font-semibold">
                        {tool.meta}
                      </span>
                    )}
                    <ArrowRight size={14} className={`${isAr ? 'rotate-180' : ''} text-[var(--cmd-muted)]`} />
                  </div>
                </div>
                <strong className="block text-sm font-semibold">
                  {isAr ? tool.titleAr : tool.titleEn}
                </strong>
                <p className="text-xs text-[var(--cmd-muted)] leading-relaxed">
                  {isAr ? tool.descAr : tool.descEn}
                </p>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
