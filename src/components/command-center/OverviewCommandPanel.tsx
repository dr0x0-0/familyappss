import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AppWindow,
  ArrowRight,
  BarChart3,
  Check,
  CloudUpload,
  Compass,
  Download,
  Edit3,
  Eye,
  Globe,
  HardDrive,
  LifeBuoy,
  Mail,
  RefreshCw,
  Send,
  Server,
  Sparkles,
  StickyNote,
  Users,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import type {
  CommandIdentityProfile,
  CommandTabId,
  DeveloperActivityItem,
  DeveloperNoteItem,
  DeveloperPreferencesDoc,
  GeneratedGreeting,
  SessionFocusArea,
} from '../../types/commandCenter';
import type { DailyAnalyticsRow, InquiryDoc } from '../../utils/ownerPortal';
import { summarizeAnalytics } from '../../utils/ownerPortal';
import type { DownloadEventDoc, VisitorProfileDoc } from '../../services/analyticsService';
import type { EmailSubscriberDoc, SupportTicketDoc } from '../../services/subscribersService';
import { SESSION_FOCUS_LABELS } from '../../data/commandCenterData';
import { FIREBASE_RUNTIME_META } from '../../firebase';

interface OverviewCommandPanelProps {
  lang: Language;
  prefs: DeveloperPreferencesDoc;
  greeting: GeneratedGreeting;
  applications: ApplicationItem[];
  analyticsRows: DailyAnalyticsRow[];
  downloadEvents: DownloadEventDoc[];
  supportTickets: SupportTicketDoc[];
  inquiries: InquiryDoc[];
  subscribers: EmailSubscriberDoc[];
  visitors: VisitorProfileDoc[];
  notes: DeveloperNoteItem[];
  activities: DeveloperActivityItem[];
  blobTotalBytes: number | null;
  blobObjectCount: number | null;
  publishedConfigAtMs: number | null;
  loadingData: boolean;
  publishingConfig: boolean;
  syncingCatalog: boolean;
  onSelectTab: (tab: CommandTabId) => void;
  onRefreshData: () => void;
  onSyncStarterCatalog: () => Promise<void>;
  onPublishGlobalConfig: () => Promise<void>;
  onOpenLiveEditOnSite?: () => void;
  onUpdateIdentity: (next: CommandIdentityProfile) => void;
  onChangeSessionFocus: (focus: SessionFocusArea) => void;
  onCycleGreeting: () => void;
}

export const OverviewCommandPanel: React.FC<OverviewCommandPanelProps> = ({
  lang,
  prefs,
  greeting,
  applications,
  analyticsRows,
  downloadEvents,
  supportTickets,
  inquiries,
  subscribers,
  visitors,
  notes,
  activities,
  blobTotalBytes,
  blobObjectCount,
  publishedConfigAtMs,
  loadingData,
  publishingConfig,
  syncingCatalog,
  onSelectTab,
  onRefreshData,
  onSyncStarterCatalog,
  onPublishGlobalConfig,
  onOpenLiveEditOnSite,
  onUpdateIdentity,
  onChangeSessionFocus,
  onCycleGreeting,
}) => {
  const isAr = lang === 'ar';
  const [editingIdentity, setEditingIdentity] = useState(false);
  const [idDraft, setIdDraft] = useState<CommandIdentityProfile>(prefs.identity);

  const stats = useMemo(() => summarizeAnalytics(analyticsRows), [analyticsRows]);
  const last14 = analyticsRows.slice(-14);
  const maxBar = Math.max(1, ...last14.map((r) => Math.max(r.pageViews, r.appViews)));
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayRow = analyticsRows.find((r) => r.dateKey === todayKey);

  const publishedApps = applications.filter((a) => a.status === 'published').length;
  const openTickets = supportTickets.filter((t) => t.status !== 'resolved');
  const newInquiries = inquiries.filter((i) => i.status === 'new');
  const totalOpenInbox = openTickets.length + newInquiries.length;
  const verifiedSubscribers = subscribers.filter((s) => s.status === 'verified').length;
  const downloadRequests = downloadEvents.filter((e) => e.eventType === 'download_request').length;
  const pinnedNotes = notes.filter((n) => n.pinned).slice(0, 3);
  const recentActivities = activities.slice(0, 5);

  const needsCatalogImport = applications.length === 0;
  const needsInitialPublish = !publishedConfigAtMs;

  return (
    <div data-testid="overview-command-panel" className="space-y-6">
      {/* Compact Executive Header & Developer Focus Strip */}
      <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cmd-accent)] font-semibold">
              <Sparkles size={14} />
              <span>{greeting.contextBadge}</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold leading-snug">
              {greeting.headline}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">{greeting.subline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRefreshData}
              disabled={loadingData}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
            >
              <RefreshCw size={13} className={loadingData ? 'animate-spin' : ''} />
              <span>{isAr ? 'تحديث البيانات' : 'Refresh'}</span>
            </button>

            {onOpenLiveEditOnSite && (
              <button
                type="button"
                onClick={onOpenLiveEditOnSite}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                <Globe size={13} />
                <span>{isAr ? 'تعديل الموقع مباشرة' : 'Edit Live Website'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean Operational Focus Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cmd-border)] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <div className="flex items-center gap-2">
              <Compass size={14} className="text-[var(--cmd-primary)] shrink-0" />
              <span className="text-[var(--cmd-muted)] font-medium">
                {isAr ? 'تركيز الجلسة:' : 'Session Focus:'}
              </span>
              <select
                value={prefs.welcome.sessionFocus}
                onChange={(e) => onChangeSessionFocus(e.target.value as SessionFocusArea)}
                aria-label={isAr ? 'تركيز الجلسة' : 'Session focus'}
                className="min-h-[32px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 text-xs font-semibold cursor-pointer"
              >
                {(Object.keys(SESSION_FOCUS_LABELS) as SessionFocusArea[]).map((k) => (
                  <option key={k} value={k}>
                    {isAr ? SESSION_FOCUS_LABELS[k].ar : SESSION_FOCUS_LABELS[k].en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCycleGreeting}
              className="text-[11px] font-semibold text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
            >
              {isAr ? 'تغيير التحية' : 'Next Greeting'}
            </button>
            <span className="text-[var(--cmd-border)]">·</span>
            <button
              type="button"
              onClick={() => {
                setIdDraft(prefs.identity);
                setEditingIdentity((v) => !v);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
            >
              <Edit3 size={12} />
              <span>{isAr ? 'بيانات المطور' : 'Edit Profile'}</span>
            </button>
          </div>
        </div>

        {editingIdentity && (
          <div className="border-t border-[var(--cmd-border)] pt-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'الاسم المعروض' : 'Display Name'}</span>
                <input
                  value={idDraft.displayName}
                  maxLength={60}
                  onChange={(e) => setIdDraft({ ...idDraft, displayName: e.target.value })}
                  className="w-full min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'الأحرف الرمزية' : 'Initials'}</span>
                <input
                  value={idDraft.avatarInitials}
                  maxLength={4}
                  onChange={(e) =>
                    setIdDraft({ ...idDraft, avatarInitials: e.target.value.toUpperCase() })
                  }
                  className="w-full min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'لون الشارة' : 'Badge Tone'}</span>
                <select
                  value={idDraft.avatarTone}
                  onChange={(e) =>
                    setIdDraft({
                      ...idDraft,
                      avatarTone: e.target.value as CommandIdentityProfile['avatarTone'],
                    })
                  }
                  className="w-full min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2"
                >
                  <option value="emerald">{isAr ? 'زمردي' : 'Emerald'}</option>
                  <option value="gold">{isAr ? 'ذهبي' : 'Gold'}</option>
                  <option value="slate">{isAr ? 'داكن محايد' : 'Slate'}</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'المسمى (عربي)' : 'Role Title (AR)'}</span>
                <input
                  value={idDraft.roleTitleAr}
                  maxLength={80}
                  onChange={(e) => setIdDraft({ ...idDraft, roleTitleAr: e.target.value })}
                  className="w-full min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{isAr ? 'المسمى (إنجليزي)' : 'Role Title (EN)'}</span>
                <input
                  value={idDraft.roleTitleEn}
                  maxLength={80}
                  onChange={(e) => setIdDraft({ ...idDraft, roleTitleEn: e.target.value })}
                  className="w-full min-h-[34px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingIdentity(false)}
                className="rounded-lg border border-[var(--cmd-border)] px-3 py-1.5 font-semibold cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateIdentity(idDraft);
                  setEditingIdentity(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-3.5 py-1.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
              >
                <Check size={13} />
                <span>{isAr ? 'حفظ' : 'Save'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Action Required Smart Readiness Banner */}
      {(needsCatalogImport || needsInitialPublish) && (
        <section
          role="region"
          aria-label={isAr ? 'خطوات التفعيل السريعة' : 'Workspace setup actions'}
          className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--cmd-accent)]">
            <AlertCircle size={16} />
            <span>
              {isAr
                ? 'إجراءات مطلوبة لتفعيل التعديل السحابي بالكامل'
                : 'Recommended Actions to Activate Full Cloud Control'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {needsCatalogImport && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5">
                <div className="space-y-0.5 min-w-0">
                  <strong className="block font-semibold">
                    {isAr
                      ? 'دليل التطبيقات السحابي فارغ حالياً'
                      : 'Cloud Application Catalog Is Empty'}
                  </strong>
                  <span className="block text-[var(--cmd-muted)]">
                    {isAr
                      ? 'استورد التطبيقات الأساسية إلى قاعدة البيانات لتتمكن من تعديلها وإضافة روابط التحميل.'
                      : 'Import built-in starter apps to Firestore so you can edit details, links, and media.'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={syncingCatalog}
                  onClick={() => void onSyncStarterCatalog()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <CloudUpload size={13} />
                  <span>
                    {syncingCatalog
                      ? isAr
                        ? 'جارٍ الاستيراد...'
                        : 'Importing...'
                      : isAr
                      ? 'استيراد التطبيقات الآن'
                      : 'Import Starter Apps'}
                  </span>
                </button>
              </div>
            )}

            {needsInitialPublish && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5">
                <div className="space-y-0.5 min-w-0">
                  <strong className="block font-semibold">
                    {isAr
                      ? 'التكوين العام للموقع غير منشور بعد'
                      : 'Public Site Config Not Yet Published'}
                  </strong>
                  <span className="block text-[var(--cmd-muted)]">
                    {isAr
                      ? 'انشر الإعدادات الحالية (المظهر، زر التحميل، شريط الإعلانات) لتعمل سحابياً لجميع الزوار.'
                      : 'Publish active appearance, download countdown, and announcement settings live.'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={publishingConfig}
                  onClick={() => void onPublishGlobalConfig()}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <Send size={13} />
                  <span>
                    {publishingConfig
                      ? isAr
                        ? 'جارٍ النشر...'
                        : 'Publishing...'
                      : isAr
                      ? 'نشر التكوين الآن'
                      : 'Publish Config Now'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6 Primary Operational KPIs (Tabular Nums) */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {[
          {
            label: isAr ? 'زيارات الموقع (30 يوم)' : 'Site Visits (30d)',
            value: stats.totalPageViews,
            sub: isAr
              ? `اليوم: ${todayRow?.pageViews ?? 0}`
              : `Today: ${todayRow?.pageViews ?? 0}`,
            Icon: Eye,
            tab: 'analytics' as CommandTabId,
          },
          {
            label: isAr ? 'التنزيلات ونقراتها' : 'Download Events',
            value: downloadEvents.length,
            sub: isAr
              ? `تحميل فعلي: ${downloadRequests}`
              : `Direct requests: ${downloadRequests}`,
            Icon: Download,
            tab: 'analytics' as CommandTabId,
          },
          {
            label: isAr ? 'الدعم والرسائل المفتوحة' : 'Open Inbox Items',
            value: totalOpenInbox,
            sub: isAr
              ? `تذاكر: ${openTickets.length} · رسائل: ${newInquiries.length}`
              : `Tickets: ${openTickets.length} · Inbox: ${newInquiries.length}`,
            Icon: LifeBuoy,
            tab: 'support' as CommandTabId,
            highlight: totalOpenInbox > 0,
          },
          {
            label: isAr ? 'تطبيقات السحابة' : 'Cloud Apps',
            value: applications.length,
            sub: isAr ? `منشور: ${publishedApps}` : `Published: ${publishedApps}`,
            Icon: AppWindow,
            tab: 'catalog' as CommandTabId,
          },
          {
            label: isAr ? 'المشتركون المؤكدون' : 'Verified Subscribers',
            value: verifiedSubscribers,
            sub: isAr
              ? `إجمالي: ${subscribers.length}`
              : `Total list: ${subscribers.length}`,
            Icon: Mail,
            tab: 'subscribers' as CommandTabId,
          },
          {
            label: isAr ? 'الزوار الموثّقون' : 'Consented Visitors',
            value: visitors.length,
            sub: isAr ? 'ملفات التفضيل' : 'Consent profiles',
            Icon: Users,
            tab: 'visitors' as CommandTabId,
          },
        ].map(({ label, value, sub, Icon, tab, highlight }) => (
          <button
            key={label}
            type="button"
            onClick={() => onSelectTab(tab)}
            className={`text-start rounded-[var(--cmd-radius)] border bg-[var(--cmd-surface)] p-4 transition-colors cursor-pointer hover:border-[var(--cmd-accent)] ${
              highlight ? 'border-[var(--cmd-accent)]' : 'border-[var(--cmd-border)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[var(--cmd-muted)] text-[11px] font-medium">
              <span className="truncate">{label}</span>
              <Icon size={14} className="text-[var(--cmd-primary)] shrink-0" />
            </div>
            <strong className="mt-2 block font-display text-2xl sm:text-3xl font-semibold tabular-nums">
              {value}
            </strong>
            <span className="mt-1 block text-[11px] text-[var(--cmd-muted)] tabular-nums truncate">
              {sub}
            </span>
          </button>
        ))}
      </section>

      {/* Main Two-Column Operational Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left: 14-Day Traffic Pulse & Environment Health */}
        <div className="xl:col-span-2 space-y-5">
          <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-[var(--cmd-primary)]" />
                <h2 className="font-display text-base font-semibold">
                  {isAr ? 'نبض الزيارات آخر ١٤ يوماً' : '14-Day Traffic & App Activity'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('analytics')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                <span>{isAr ? 'التحليلات التفصيلية' : 'Detailed Analytics'}</span>
                <ArrowRight size={13} className={isAr ? 'rotate-180' : ''} />
              </button>
            </div>

            {last14.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--cmd-border)] p-6 text-center space-y-2">
                <p className="text-xs font-semibold">
                  {isAr
                    ? 'لا توجد سجلات زيارات يومية مسجلة حتى الآن.'
                    : 'No daily traffic rows recorded yet.'}
                </p>
                <p className="text-[11px] text-[var(--cmd-muted)]">
                  {isAr
                    ? 'يتم الآن تسجيل جميع الزيارات العامة تلقائياً فور تصفح الموقع. افتح التحليلات لإجراء فحص اتصال فوري.'
                    : 'Public visits now record automatically on page load. Open Analytics to run an instant verification ping.'}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectTab('analytics')}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
                >
                  <span>{isAr ? 'فتح صفحة التحليلات' : 'Open Analytics'}</span>
                </button>
              </div>
            ) : (
              <div className="h-44 flex items-end gap-2 pt-3">
                {last14.map((row) => {
                  const vH = Math.round((row.pageViews / maxBar) * 100);
                  const aH = Math.round((row.appViews / maxBar) * 100);
                  return (
                    <div
                      key={row.dateKey}
                      title={`${row.dateKey}: ${row.pageViews} visits · ${row.appViews} app views`}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <div className="w-full flex items-end justify-center gap-0.5 h-full">
                        <div
                          className="w-2.5 sm:w-3 rounded-t bg-[var(--cmd-primary)]"
                          style={{ height: `${Math.max(5, vH)}%` }}
                        />
                        <div
                          className="w-2.5 sm:w-3 rounded-t bg-[var(--cmd-accent)]"
                          style={{ height: `${Math.max(5, aH)}%` }}
                        />
                      </div>
                      <span dir="ltr" className="font-mono text-[10px] text-[var(--cmd-muted)] tabular-nums">
                        {row.dateKey.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Direct Quick Management Shortcuts */}
          <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
            <h2 className="font-display text-base font-semibold">
              {isAr ? 'الوصول السريع لإدارة الموقع والمنظومة' : 'Quick Management Actions'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              {(
                [
                  {
                    id: 'site_editor' as CommandTabId,
                    label: isAr ? 'نصوص وأقسام الموقع' : 'Site Text & Sections',
                    Icon: Globe,
                  },
                  {
                    id: 'catalog' as CommandTabId,
                    label: isAr ? 'التطبيقات والروابط' : 'Apps & Links',
                    Icon: AppWindow,
                  },
                  {
                    id: 'blob' as CommandTabId,
                    label: isAr ? 'مستودع الملفات (APK)' : 'Blob Repository',
                    Icon: HardDrive,
                  },
                  {
                    id: 'ads' as CommandTabId,
                    label: isAr ? 'شبكة الإعلانات' : 'Ad Network',
                    Icon: BarChart3,
                  },
                  {
                    id: 'cms' as CommandTabId,
                    label: isAr ? 'المقالات والتقييمات' : 'Articles & Reviews',
                    Icon: Edit3,
                  },
                  {
                    id: 'color_lab' as CommandTabId,
                    label: isAr ? 'الألوان ونشر الثيم' : 'Colors & Theme',
                    Icon: Sparkles,
                  },
                  {
                    id: 'promotions' as CommandTabId,
                    label: isAr ? 'التحديثات والإعلانات' : 'Updates Board',
                    Icon: Send,
                  },
                  {
                    id: 'settings' as CommandTabId,
                    label: isAr ? 'إصدارات وِرد والإعدادات' : 'WIRD & Site Config',
                    Icon: Server,
                  },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className="flex items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-2.5 text-start font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
                >
                  <Icon size={14} className="text-[var(--cmd-primary)] shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* System Health Bar */}
          <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-sm font-semibold flex items-center gap-1.5">
                <Server size={14} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'حالة الخدمات والبيئة' : 'Environment & Storage Status'}</span>
              </h2>
              <button
                type="button"
                onClick={() => onSelectTab('settings')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'إعدادات النشر ←' : 'Site Settings →'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="border-s-2 border-[var(--cmd-primary)] ps-3 py-0.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'قاعدة البيانات' : 'Firestore DB'}
                </span>
                <strong dir="ltr" className="font-mono truncate block">
                  {FIREBASE_RUNTIME_META.projectId}
                </strong>
              </div>
              <div className="border-s-2 border-[var(--cmd-accent)] ps-3 py-0.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'مستودع Blob' : 'Vercel Blob'}
                </span>
                <strong className="tabular-nums truncate block">
                  {blobTotalBytes !== null
                    ? `${(blobTotalBytes / (1024 * 1024)).toFixed(2)} MB (${blobObjectCount ?? 0})`
                    : isAr
                    ? 'غير مهيأ محلياً'
                    : 'Not configured locally'}
                </strong>
              </div>
              <div className="border-s-2 border-[var(--cmd-border)] ps-3 py-0.5">
                <span className="block text-[11px] text-[var(--cmd-muted)]">
                  {isAr ? 'آخر نشر للتكوين' : 'Last Config Publish'}
                </span>
                <strong dir="ltr" className="font-mono tabular-nums truncate block">
                  {publishedConfigAtMs
                    ? new Date(publishedConfigAtMs).toLocaleDateString()
                    : isAr
                    ? 'غير منشور'
                    : 'Draft only'}
                </strong>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Inbox Queue, Recent Activity & Pinned Notes */}
        <div className="space-y-5">
          {/* Open Support / Inquiries Queue */}
          <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold flex items-center gap-1.5">
                <LifeBuoy size={14} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'صندوق الدعم والرسائل' : 'Active Inbox Queue'}</span>
              </h2>
              <button
                type="button"
                onClick={() => onSelectTab('support')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'فتح الصندوق' : 'Open Inbox'}
              </button>
            </div>

            {openTickets.length === 0 && newInquiries.length === 0 ? (
              <p className="text-xs text-[var(--cmd-muted)] py-2">
                {isAr
                  ? 'لا توجد تذاكر دعم مفتوحة أو رسائل جديدة.'
                  : 'Inbox is clear — no open tickets or unread inquiries.'}
              </p>
            ) : (
              <div className="divide-y divide-[var(--cmd-border)] text-xs">
                {openTickets.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTab('support')}
                    className="w-full py-2.5 text-start flex items-start justify-between gap-2 hover:text-[var(--cmd-primary)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate">{t.subject}</strong>
                      <span className="block text-[11px] text-[var(--cmd-muted)] truncate">
                        {t.name} · {t.ticketCode}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-[var(--cmd-accent)] shrink-0">
                      {t.status}
                    </span>
                  </button>
                ))}
                {newInquiries.slice(0, 2).map((inq) => (
                  <button
                    key={inq.id}
                    type="button"
                    onClick={() => onSelectTab('support')}
                    className="w-full py-2.5 text-start flex items-start justify-between gap-2 hover:text-[var(--cmd-primary)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate">{inq.name}</strong>
                      <span className="block text-[11px] text-[var(--cmd-muted)] truncate">
                        {inq.message}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-[var(--cmd-accent)] shrink-0">
                      {isAr ? 'جديد' : 'NEW'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Pinned Notes */}
          <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold flex items-center gap-1.5">
                <StickyNote size={14} className="text-[var(--cmd-accent)]" />
                <span>{isAr ? 'الملاحظات المثبتة' : 'Pinned Notes'}</span>
              </h2>
              <button
                type="button"
                onClick={() => onSelectTab('notes')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'الملاحظات' : 'All Notes'}
              </button>
            </div>
            {pinnedNotes.length === 0 ? (
              <p className="text-xs text-[var(--cmd-muted)] py-1">
                {isAr ? 'لا توجد ملاحظات مثبّتة حالياً.' : 'No pinned developer notes yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[var(--cmd-border)] text-xs">
                {pinnedNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onSelectTab('notes')}
                    className="w-full py-2 text-start hover:text-[var(--cmd-primary)] cursor-pointer"
                  >
                    <strong className="block truncate">{n.title}</strong>
                    {n.body && (
                      <span className="block text-[11px] text-[var(--cmd-muted)] truncate">
                        {n.body}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Recent Audit Activity */}
          <section className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold flex items-center gap-1.5">
                <Activity size={14} className="text-[var(--cmd-primary)]" />
                <span>{isAr ? 'آخر التعديلات المسجلة' : 'Recent Activity'}</span>
              </h2>
              <button
                type="button"
                onClick={() => onSelectTab('activity')}
                className="text-xs font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
              >
                {isAr ? 'السجل' : 'History'}
              </button>
            </div>
            {recentActivities.length === 0 ? (
              <p className="text-xs text-[var(--cmd-muted)] py-1">
                {isAr
                  ? 'سيتم تسجيل كل تعديل تنفذه في اللوحة هنا تلقائياً.'
                  : 'Dashboard edits and publishes appear here automatically.'}
              </p>
            ) : (
              <div className="divide-y divide-[var(--cmd-border)] text-xs">
                {recentActivities.map((ev) => (
                  <div key={ev.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="truncate font-medium">
                      {ev.action}
                      {ev.targetLabel ? ` — ${ev.targetLabel}` : ''}
                    </span>
                    <span dir="ltr" className="font-mono text-[10px] text-[var(--cmd-muted)] tabular-nums shrink-0">
                      {new Date(ev.createdAtMs).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
