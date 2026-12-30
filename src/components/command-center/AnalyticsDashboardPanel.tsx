import React, { useMemo, useState } from 'react';
import {
  Activity,
  AppWindow,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  HardDrive,
  LifeBuoy,
  Mail,
  MousePointerClick,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { ApplicationItem, Language } from '../../types/ecosystem';
import type { DailyAnalyticsRow, InquiryDoc } from '../../utils/ownerPortal';
import { summarizeAnalytics } from '../../utils/ownerPortal';
import type { DownloadEventDoc, VisitorProfileDoc } from '../../services/analyticsService';
import type { EmailSubscriberDoc, SupportTicketDoc } from '../../services/subscribersService';
import { trackDailyEngagement } from '../../services/firestoreService';

interface AnalyticsDashboardPanelProps {
  lang: Language;
  sanctuaryMode: boolean;
  analyticsRows: DailyAnalyticsRow[];
  downloadEvents: DownloadEventDoc[];
  applications: ApplicationItem[];
  visitors: VisitorProfileDoc[];
  subscribers: EmailSubscriberDoc[];
  supportTickets: SupportTicketDoc[];
  inquiries: InquiryDoc[];
  articlesCount: number;
  reviewsCount: number;
  blobTotalBytes: number | null;
  blobObjectCount: number | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AnalyticsDashboardPanel: React.FC<AnalyticsDashboardPanelProps> = ({
  lang,
  sanctuaryMode,
  analyticsRows,
  downloadEvents,
  applications,
  visitors,
  subscribers,
  supportTickets,
  inquiries,
  articlesCount,
  reviewsCount,
  blobTotalBytes,
  blobObjectCount,
  loading,
  onRefresh,
  onToast,
}) => {
  const isAr = lang === 'ar';
  const [periodDays, setPeriodDays] = useState<7 | 14 | 30>(14);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [recordingPing, setRecordingPing] = useState(false);

  const visibleRows = useMemo(
    () => analyticsRows.slice(-periodDays),
    [analyticsRows, periodDays]
  );
  const stats = useMemo(() => summarizeAnalytics(visibleRows), [visibleRows]);
  const maxBar = Math.max(1, ...visibleRows.map((r) => Math.max(r.pageViews, r.appViews)));

  const inspectedRow = useMemo(() => {
    if (visibleRows.length === 0) return null;
    if (selectedDateKey) {
      return visibleRows.find((r) => r.dateKey === selectedDateKey) ?? visibleRows[visibleRows.length - 1];
    }
    return visibleRows[visibleRows.length - 1];
  }, [selectedDateKey, visibleRows]);

  const downloadBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { slug: string; clicks: number; requests: number; lastMs: number }
    >();
    for (const ev of downloadEvents) {
      const slug = ev.appSlug || 'unknown';
      const cur = map.get(slug) ?? { slug, clicks: 0, requests: 0, lastMs: 0 };
      if (ev.eventType === 'download_request') cur.requests += 1;
      else cur.clicks += 1;
      if (ev.createdAtMs > cur.lastMs) cur.lastMs = ev.createdAtMs;
      map.set(slug, cur);
    }
    return Array.from(map.values())
      .map((item) => {
        const app = applications.find(
          (a) => a.slug === item.slug || a.id === item.slug
        );
        return {
          ...item,
          total: item.clicks + item.requests,
          name: app ? app.name[lang] : item.slug,
          status: app?.status ?? null,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [applications, downloadEvents, lang]);

  const totalDownloadClicks = downloadEvents.filter((e) => e.eventType === 'download_click').length;
  const totalDownloadRequests = downloadEvents.filter((e) => e.eventType === 'download_request').length;
  const verifiedSubs = subscribers.filter((s) => s.status === 'verified').length;
  const openTickets = supportTickets.filter((t) => t.status !== 'resolved').length;

  const handleVerificationPing = async () => {
    setRecordingPing(true);
    try {
      await trackDailyEngagement('pageView', {
        lang,
        isDark: sanctuaryMode,
        force: true,
      });
      await onRefresh();
      onToast(
        isAr
          ? 'تم تسجيل زيارة فحص وتحديث عدادات اليوم مباشرة.'
          : 'Verification visit recorded and daily analytics refreshed.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      onToast(
        isAr
          ? `تعذر تسجيل الفحص: ${msg}`
          : `Verification ping failed: ${msg}`
      );
    } finally {
      setRecordingPing(false);
    }
  };

  return (
    <div data-testid="analytics-dashboard-panel" className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-[var(--cmd-primary)]" />
            <h1 className="font-display text-xl sm:text-2xl font-semibold">
              {isAr ? 'التحليلات وإحصائيات المنظومة الحقيقية' : 'Real Analytics & Ecosystem Telemetry'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {isAr
              ? 'بيانات يومية مباشرة من قاعدة البيانات دون أي أرقام وهمية أو بيانات شخصية.'
              : 'Live daily aggregate metrics directly from Firestore — zero simulated figures or personal tracking.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-0.5">
            {([7, 14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setPeriodDays(days)}
                className={`rounded-md px-2.5 py-1.5 font-semibold cursor-pointer tabular-nums ${
                  periodDays === days
                    ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                    : 'text-[var(--cmd-muted)] hover:text-[var(--cmd-text)]'
                }`}
              >
                {isAr ? `${days} يوم` : `${days}d`}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={recordingPing}
            onClick={() => void handleVerificationPing()}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-accent)] bg-[var(--cmd-bg)] px-3 font-semibold hover:bg-[var(--cmd-primary)] hover:text-[var(--cmd-on-primary)] transition-colors cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 size={13} />
            <span>
              {recordingPing
                ? isAr
                  ? 'جارٍ الاختبار...'
                  : 'Testing...'
                : isAr
                ? 'اختبار تسجيل زيارة الآن'
                : 'Record Test Visit'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void onRefresh()}
            disabled={loading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>{isAr ? 'تحديث' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* KPI Grid — real numbers (0 when connected & empty) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: isAr ? `إجمالي الزيارات (${periodDays}ي)` : `Page Visits (${periodDays}d)`,
            value: stats.totalPageViews,
            meta:
              stats.growthDeltaPercent === null
                ? isAr
                  ? 'بيانات يوم أولي'
                  : 'Initial baseline'
                : isAr
                ? `النمو: ${stats.growthDeltaPercent >= 0 ? '+' : ''}${stats.growthDeltaPercent}%`
                : `Trend: ${stats.growthDeltaPercent >= 0 ? '+' : ''}${stats.growthDeltaPercent}%`,
            Icon: TrendingUp,
          },
          {
            label: isAr ? 'مشاهدات صفحات التطبيقات' : 'Application Page Views',
            value: stats.totalAppViews,
            meta: isAr ? `متوسط يومي: ${stats.avgDailyViews}` : `Daily avg: ${stats.avgDailyViews}`,
            Icon: AppWindow,
          },
          {
            label: isAr ? 'نقرات التحميل' : 'Download Clicks',
            value: totalDownloadClicks,
            meta: isAr ? `طلبات التحميل: ${totalDownloadRequests}` : `Direct requests: ${totalDownloadRequests}`,
            Icon: MousePointerClick,
          },
          {
            label: isAr ? 'التنزيلات الفعلية المسجلة' : 'Download Requests',
            value: totalDownloadRequests,
            meta: isAr ? `إجمالي الأحداث: ${downloadEvents.length}` : `Total events: ${downloadEvents.length}`,
            Icon: Download,
          },
          {
            label: isAr ? 'الزوار أصحاب التفضيلات' : 'Consented Visitors',
            value: visitors.length,
            meta: isAr ? 'ملفات موافقة الكوكيز' : 'Active consent records',
            Icon: Users,
          },
          {
            label: isAr ? 'المشتركون المؤكدون' : 'Verified Subscribers',
            value: verifiedSubs,
            meta: isAr ? `إجمالي القائمة: ${subscribers.length}` : `Total list: ${subscribers.length}`,
            Icon: Mail,
          },
          {
            label: isAr ? 'التذاكر المفتوحة / الرسائل' : 'Open Tickets / Inbox',
            value: `${openTickets} / ${inquiries.length}`,
            meta: isAr ? `إجمالي التذاكر: ${supportTickets.length}` : `Total tickets: ${supportTickets.length}`,
            Icon: LifeBuoy,
          },
          {
            label: isAr ? 'المحتوى المنشور' : 'Published Content',
            value: applications.filter((a) => a.status === 'published').length,
            meta: isAr
              ? `مقالات: ${articlesCount} · تقييمات: ${reviewsCount}`
              : `Articles: ${articlesCount} · Reviews: ${reviewsCount}`,
            Icon: BookOpen,
          },
        ].map(({ label, value, meta, Icon }) => (
          <div
            key={label}
            className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--cmd-muted)]">
              <span className="truncate">{label}</span>
              <Icon size={14} className="text-[var(--cmd-primary)] shrink-0" />
            </div>
            <strong className="font-display text-2xl sm:text-3xl font-semibold tabular-nums block">
              {value}
            </strong>
            <span className="block text-[11px] text-[var(--cmd-muted)] tabular-nums">{meta}</span>
          </div>
        ))}
      </div>

      {/* Main Chart + Audience & Storage Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <h2 className="font-display text-base font-semibold">
              {isAr ? `حركة الزيارات اليومية (آخر ${periodDays} يوماً)` : `Daily Traffic Breakdown (${periodDays}d)`}
            </h2>
            <div className="flex items-center gap-4 text-[var(--cmd-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--cmd-primary)]" />
                {isAr ? 'الزيارات' : 'Page Views'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[var(--cmd-accent)]" />
                {isAr ? 'مشاهدات التطبيقات' : 'App Views'}
              </span>
            </div>
          </div>

          {visibleRows.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--cmd-border)] p-8 text-center space-y-2">
              <Activity size={20} className="mx-auto text-[var(--cmd-muted)]" />
              <p className="text-sm font-semibold">
                {isAr ? 'لا توجد أيام مسجلة في هذه الفترة بعد' : 'No daily analytics rows recorded in this range yet'}
              </p>
              <p className="text-xs text-[var(--cmd-muted)] max-w-md mx-auto">
                {isAr
                  ? 'اضغط على «اختبار تسجيل زيارة الآن» بالأعلى أو زر الموقع العام للتأكد من تدفق البيانات فوراً.'
                  : 'Click "Record Test Visit" above or open the public site to verify telemetry ingestion immediately.'}
              </p>
            </div>
          ) : (
            <>
              <div className="h-52 flex items-end gap-1.5 sm:gap-2 pt-4">
                {visibleRows.map((row) => {
                  const visitsH = Math.round((row.pageViews / maxBar) * 100);
                  const engH = Math.round((row.appViews / maxBar) * 100);
                  const isSelected = inspectedRow?.dateKey === row.dateKey;
                  return (
                    <button
                      key={row.dateKey}
                      type="button"
                      onClick={() => setSelectedDateKey(row.dateKey)}
                      className={`flex-1 flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer rounded-t px-0.5 ${
                        isSelected ? 'bg-[var(--cmd-bg)]' : 'hover:bg-[var(--cmd-bg)]/60'
                      }`}
                      title={`${row.dateKey}: ${row.pageViews} visits / ${row.appViews} app views`}
                    >
                      <div className="w-full flex items-end justify-center gap-0.5 h-full">
                        <div
                          className="w-2 sm:w-3 rounded-t bg-[var(--cmd-primary)] transition-all"
                          style={{ height: `${Math.max(5, visitsH)}%` }}
                        />
                        <div
                          className="w-2 sm:w-3 rounded-t bg-[var(--cmd-accent)] transition-all"
                          style={{ height: `${Math.max(5, engH)}%` }}
                        />
                      </div>
                      <span dir="ltr" className="font-mono text-[10px] text-[var(--cmd-muted)] tabular-nums">
                        {row.dateKey.slice(5)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {inspectedRow && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cmd-border)] pt-3 text-xs">
                  <div className="font-mono font-semibold text-[var(--cmd-primary)]" dir="ltr">
                    {inspectedRow.dateKey}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 tabular-nums text-[var(--cmd-muted)]">
                    <span>
                      {isAr ? 'الزيارات:' : 'Visits:'}{' '}
                      <strong className="text-[var(--cmd-text)]">{inspectedRow.pageViews}</strong>
                    </span>
                    <span>
                      {isAr ? 'التطبيقات:' : 'Apps:'}{' '}
                      <strong className="text-[var(--cmd-text)]">{inspectedRow.appViews}</strong>
                    </span>
                    <span>
                      {isAr ? 'عربي/إنجليزي:' : 'AR/EN:'}{' '}
                      <strong className="text-[var(--cmd-text)]">
                        {inspectedRow.arViews}/{inspectedRow.enViews}
                      </strong>
                    </span>
                    <span>
                      {isAr ? 'الوضع الليلي:' : 'Dark:'}{' '}
                      <strong className="text-[var(--cmd-text)]">{inspectedRow.nightViews}</strong>
                    </span>
                    <span>
                      {isAr ? 'الاستفسارات:' : 'Inquiries:'}{' '}
                      <strong className="text-[var(--cmd-text)]">{inspectedRow.inquiriesCount}</strong>
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Audience Preferences & Repository Usage */}
        <div className="space-y-5">
          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {isAr ? 'تفضيلات الجمهور والذروة' : 'Audience & Peaks'}
            </h2>
            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[var(--cmd-muted)]">
                    {isAr ? 'نسبة التصفح العربي' : 'Arabic Language Share'}
                  </span>
                  <strong className="tabular-nums">{stats.arPercentage}%</strong>
                </div>
                <div className="h-2 rounded-full bg-[var(--cmd-bg)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--cmd-primary)]"
                    style={{ width: `${stats.arPercentage}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[var(--cmd-muted)]">
                    {isAr ? 'نسبة الوضع الليلي' : 'Night Sanctuary Share'}
                  </span>
                  <strong className="tabular-nums">{stats.nightPercentage}%</strong>
                </div>
                <div className="h-2 rounded-full bg-[var(--cmd-bg)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--cmd-accent)]"
                    style={{ width: `${stats.nightPercentage}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--cmd-border)]">
                <div>
                  <span className="block text-[11px] text-[var(--cmd-muted)]">
                    {isAr ? 'متوسط الزيارات اليومي' : 'Avg Daily Views'}
                  </span>
                  <strong className="text-base tabular-nums">{stats.avgDailyViews}</strong>
                </div>
                <div>
                  <span className="block text-[11px] text-[var(--cmd-muted)]">
                    {isAr ? 'أعلى يوم نشاطاً' : 'Peak Activity Day'}
                  </span>
                  <strong dir="ltr" className="font-mono text-xs tabular-nums">
                    {stats.peakDateKey || (isAr ? 'لا يوجد' : 'None yet')}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cmd-muted)]">
              <HardDrive size={14} className="text-[var(--cmd-primary)]" />
              <span>{isAr ? 'مستودع التخزين (Vercel Blob)' : 'Blob Repository Usage'}</span>
            </div>
            <div className="font-display text-2xl font-semibold tabular-nums">
              {blobTotalBytes !== null
                ? `${(blobTotalBytes / (1024 * 1024)).toFixed(2)} MB`
                : isAr
                ? 'غير متصل محلياً'
                : 'Not configured locally'}
            </div>
            <p className="text-xs text-[var(--cmd-muted)] tabular-nums">
              {blobObjectCount !== null
                ? isAr
                  ? `إجمالي الملفات المرفوعة: ${blobObjectCount}`
                  : `Live objects stored: ${blobObjectCount}`
                : isAr
                ? 'يظهر الحجم الفعلي تلقائياً عند توفر BLOB_READ_WRITE_TOKEN.'
                : 'Configure BLOB_READ_WRITE_TOKEN to count live storage objects.'}
            </p>
          </div>
        </div>
      </div>

      {/* Per-Application Download Events Table */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold">
            {isAr ? 'إحصائيات التحميل حسب التطبيق' : 'Downloads Breakdown by Application'}
          </h2>
          <span className="text-xs text-[var(--cmd-muted)] tabular-nums">
            {isAr
              ? `إجمالي الأحداث: ${downloadEvents.length}`
              : `Total recorded events: ${downloadEvents.length}`}
          </span>
        </div>

        {downloadBreakdown.length === 0 ? (
          <p className="text-xs text-[var(--cmd-muted)] py-3">
            {isAr
              ? 'لم تُسجَّل نقرات أو طلبات تحميل بعد. ستظهر تلقائياً عند ضغط الزوار على أزرار التنزيل في الموقع.'
              : 'No download clicks or requests recorded yet. Events appear automatically when visitors initiate app downloads.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[var(--cmd-border)] text-[var(--cmd-muted)] text-start">
                  <th className="py-2.5 pe-4 font-semibold">{isAr ? 'التطبيق' : 'Application'}</th>
                  <th className="py-2.5 px-3 font-semibold">{isAr ? 'المعرف' : 'Slug'}</th>
                  <th className="py-2.5 px-3 font-semibold">{isAr ? 'النقرات' : 'Clicks'}</th>
                  <th className="py-2.5 px-3 font-semibold">{isAr ? 'طلبات التحميل' : 'Requests'}</th>
                  <th className="py-2.5 ps-3 font-semibold">{isAr ? 'الإجمالي' : 'Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--cmd-border)]">
                {downloadBreakdown.map((item) => (
                  <tr key={item.slug}>
                    <td className="py-2.5 pe-4 font-semibold">{item.name}</td>
                    <td dir="ltr" className="py-2.5 px-3 font-mono text-[var(--cmd-muted)]">
                      {item.slug}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums">{item.clicks}</td>
                    <td className="py-2.5 px-3 tabular-nums">{item.requests}</td>
                    <td className="py-2.5 ps-3 font-semibold tabular-nums text-[var(--cmd-primary)]">
                      {item.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
