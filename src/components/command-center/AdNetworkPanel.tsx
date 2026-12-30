import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { Language } from '../../types/ecosystem';
import type {
  AdAffiliateLinkConfig,
  AdNetworkApiStatus,
  AdNetworkConfigDoc,
  AdNetworkDomain,
  AdNetworkPlacement,
  AdStatsResponse,
  AdUnitConfig,
  AdUnitPosition,
  BoostCpmSelfReportedStatus,
} from '../../types/adNetwork';
import {
  ADSTERRA_NETWORK_LIMITATIONS,
  ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_AR,
  ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_EN,
  createDefaultAdNetworkConfig,
  parseAdsterraEmbedSnippet,
  validateAdUnitScriptUrl,
  validateAffiliateUrl,
} from '../../utils/adNetwork';
import {
  fetchAdNetworkApiStatus,
  fetchAdNetworkConfig,
  fetchOwnerAdDomains,
  fetchOwnerAdPlacements,
  fetchOwnerAdStats,
  saveAdNetworkConfig,
} from '../../services/adNetworkService';
import { formatCloudError } from '../../services/firestoreService';

interface AdNetworkPanelProps {
  lang: Language;
  ownerUid: string;
  onConfigSaved?: (next: AdNetworkConfigDoc) => void;
  onToast: (msg: string) => void;
  onRecordAction?: (action: string, target: string) => void;
}

function isoDateDaysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
}

export const AdNetworkPanel: React.FC<AdNetworkPanelProps> = ({
  lang,
  ownerUid,
  onConfigSaved,
  onToast,
  onRecordAction,
}) => {
  const isAr = lang === 'ar';

  const [config, setConfig] = useState<AdNetworkConfigDoc>(() =>
    createDefaultAdNetworkConfig(ownerUid)
  );
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Real API status & live stats
  const [apiStatus, setApiStatus] = useState<AdNetworkApiStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [domains, setDomains] = useState<AdNetworkDomain[]>([]);
  const [placements, setPlacements] = useState<AdNetworkPlacement[]>([]);
  const [stats, setStats] = useState<AdStatsResponse | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [startDate, setStartDate] = useState(() => isoDateDaysAgo(6));
  const [finishDate, setFinishDate] = useState(() => isoDateDaysAgo(0));
  const [groupBy, setGroupBy] = useState<'date' | 'placement' | 'domain' | 'country'>('date');

  // Snippet import form
  const [snippetText, setSnippetText] = useState('');
  const [snippetLabel, setSnippetLabel] = useState('');
  const [snippetPlacementId, setSnippetPlacementId] = useState('');
  const [snippetPosition, setSnippetPosition] = useState<AdUnitPosition>('mid');
  const [snippetError, setSnippetError] = useState<string | null>(null);

  // Optional disclosed affiliate link form
  const [affProgram, setAffProgram] = useState('');
  const [affLabelAr, setAffLabelAr] = useState('');
  const [affLabelEn, setAffLabelEn] = useState('');
  const [affUrl, setAffUrl] = useState('');
  const [affDisclosureAr, setAffDisclosureAr] = useState('رابط تسويق بالعمولة مصرّح به');
  const [affDisclosureEn, setAffDisclosureEn] = useState('Disclosed affiliate link');
  const [affPosition, setAffPosition] = useState<AdUnitPosition>('mid');
  const [affError, setAffError] = useState<string | null>(null);

  // Support escalation template copy state
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [confirmDeleteUnitId, setConfirmDeleteUnitId] = useState<string | null>(null);
  const [confirmDeleteAffId, setConfirmDeleteAffId] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    setLoadingConfig(true);
    try {
      const remote = await fetchAdNetworkConfig();
      if (remote) {
        setConfig(remote);
      } else {
        setConfig(createDefaultAdNetworkConfig(ownerUid));
      }
      setDirty(false);
    } catch (err) {
      onToast(formatCloudError(err, isAr));
    } finally {
      setLoadingConfig(false);
    }
  }, [isAr, onToast, ownerUid]);

  const loadApiStatusAndStats = useCallback(
    async (opts?: { fetchDomains?: boolean }) => {
      setLoadingStatus(true);
      setStatsError(null);
      try {
        const status = await fetchAdNetworkApiStatus();
        setApiStatus(status);
        if (status.configured) {
          setLoadingStats(true);
          try {
            const [statsRes, domRes, plcRes] = await Promise.all([
              fetchOwnerAdStats({ startDate, finishDate, groupBy }),
              opts?.fetchDomains !== false ? fetchOwnerAdDomains() : Promise.resolve(null),
              opts?.fetchDomains !== false ? fetchOwnerAdPlacements() : Promise.resolve(null),
            ]);
            setStats(statsRes);
            if (domRes && domRes.domains.length > 0) setDomains(domRes.domains);
            if (plcRes && plcRes.placements.length > 0) setPlacements(plcRes.placements);
          } catch (err) {
            setStatsError(err instanceof Error ? err.message : String(err));
            setStats(null);
          } finally {
            setLoadingStats(false);
          }
        } else {
          setStats(null);
          setDomains([]);
          setPlacements([]);
        }
      } catch (err) {
        setStatsError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoadingStatus(false);
      }
    },
    [finishDate, groupBy, startDate]
  );

  // Load saved Firestore ad config strictly once on mount (never clobbered by stats filter changes)
  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  // Load API status and directory once on mount
  useEffect(() => {
    void loadApiStatusAndStats({ fetchDomains: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mutateConfig = useCallback((updater: (prev: AdNetworkConfigDoc) => AdNetworkConfigDoc) => {
    setConfig((prev) => updater(prev));
    setDirty(true);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveAdNetworkConfig(config, ownerUid);
      setConfig(saved);
      setDirty(false);
      onConfigSaved?.(saved);
      onRecordAction?.(
        isAr ? 'تحديث إعدادات شبكة الإعلانات الحقيقية' : 'Updated live ad network configuration',
        'ad_network_config/live'
      );
      onToast(
        isAr
          ? 'تم حفظ إعدادات الإعلانات الحقيقية ونشرها بنجاح'
          : 'Advertising configuration saved and published'
      );
    } catch (err) {
      onToast(formatCloudError(err, isAr));
    } finally {
      setSaving(false);
    }
  };

  const handleImportSnippet = () => {
    setSnippetError(null);
    const parsed = parseAdsterraEmbedSnippet(snippetText);
    if (!parsed.ok || !parsed.unit) {
      setSnippetError(parsed.error || (isAr ? 'كود الوحدة غير صالح.' : 'Invalid ad snippet.'));
      return;
    }

    const newUnit: AdUnitConfig = {
      id: `unit-${Date.now().toString(36)}`,
      label:
        snippetLabel.trim() ||
        (parsed.unit.format === 'native_banner'
          ? isAr
            ? 'بانر أصلي Adsterra'
            : 'Adsterra Native Banner'
          : `Adsterra ${parsed.unit.width}x${parsed.unit.height}`),
      provider: 'adsterra',
      placementId: snippetPlacementId.trim().slice(0, 64),
      zoneKey: parsed.unit.zoneKey,
      scriptUrl: parsed.unit.scriptUrl,
      containerId: parsed.unit.containerId,
      width: parsed.unit.width,
      height: parsed.unit.height,
      format: parsed.unit.format,
      position: snippetPosition,
      enabled: true,
      notes: '',
    };

    mutateConfig((prev) => ({
      ...prev,
      provider: 'adsterra',
      units: [...prev.units.slice(0, 11), newUnit],
    }));
    setSnippetText('');
    setSnippetLabel('');
    setSnippetPlacementId('');
    onToast(
      isAr
        ? 'تم تحليل كود Adsterra وإضافة الوحدة. اضغط «حفظ ونشر» لتطبيقها.'
        : 'Genuine Adsterra unit parsed and added. Click Save & Publish to go live.'
    );
  };

  const handleAddAffiliateLink = () => {
    setAffError(null);
    const check = validateAffiliateUrl(affUrl);
    if (!check.valid) {
      setAffError(check.reason || (isAr ? 'الرابط غير صالح.' : 'Invalid HTTPS URL.'));
      return;
    }
    if (!affLabelAr.trim() && !affLabelEn.trim()) {
      setAffError(isAr ? 'أدخل عنواناً واضحاً للرابط.' : 'Enter a clear link label.');
      return;
    }
    if (!affProgram.trim()) {
      setAffError(
        isAr
          ? 'أدخل اسم برنامج التسويق بالعمولة المعتمد (مثلاً: Amazon Associates).'
          : 'Enter the approved affiliate program name (e.g., Amazon Associates).'
      );
      return;
    }

    const nextLink: AdAffiliateLinkConfig = {
      id: `aff-${Date.now().toString(36)}`,
      programName: affProgram.trim().slice(0, 80),
      labelAr: affLabelAr.trim().slice(0, 100),
      labelEn: affLabelEn.trim().slice(0, 100),
      url: check.normalized,
      disclosureAr: affDisclosureAr.trim().slice(0, 200) || 'رابط تسويق بالعمولة مصرّح به',
      disclosureEn: affDisclosureEn.trim().slice(0, 200) || 'Disclosed affiliate link',
      position: affPosition,
      enabled: true,
    };

    mutateConfig((prev) => ({
      ...prev,
      affiliateLinks: [...prev.affiliateLinks.slice(0, 5), nextLink],
    }));
    setAffProgram('');
    setAffLabelAr('');
    setAffLabelEn('');
    setAffUrl('');
    onToast(
      isAr
        ? 'تمت إضافة رابط التسويق بالعمولة المصرّح به. اضغط «حفظ ونشر».'
        : 'Disclosed affiliate link added. Click Save & Publish.'
    );
  };

  const handleCopySupportTemplate = async () => {
    const template = isAr
      ? ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_AR
      : ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_EN;
    try {
      await navigator.clipboard.writeText(template);
      setCopiedTemplate(true);
      window.setTimeout(() => setCopiedTemplate(false), 2000);
      onToast(isAr ? 'تم نسخ رسالة دعم Adsterra' : 'Adsterra support message copied');
    } catch {
      onToast(isAr ? 'تعذر النسخ تلقائياً' : 'Clipboard unavailable');
    }
  };

  const validUnitsCount = useMemo(
    () => config.units.filter((u) => validateAdUnitScriptUrl(u.scriptUrl).valid).length,
    [config.units]
  );

  const summary = stats?.configured ? stats.summary : null;

  return (
    <div className="space-y-6" data-testid="ad-network-panel">
      {/* Header & Save Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-xl sm:text-2xl font-semibold">
            {isAr ? 'إدارة الإعلانات الحقيقية (Adsterra)' : 'Real Advertising Network Control (Adsterra)'}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)] leading-relaxed">
            {isAr
              ? 'متصل فقط بالشبكة الإعلانية الحقيقية ووحداتها المعتمدة. لا توجد أي بطاقات إعلانية وهمية أو شعارات أمازون/نون تجميلية أو أرباح محاكاة.'
              : 'Connected strictly to genuine ad network scripts and reporting. Zero fake ad cards, zero decorative Amazon/Noon placeholders, and zero simulated revenue.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              void loadConfig();
              void loadApiStatusAndStats({ fetchDomains: true });
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
          >
            <RefreshCw size={14} className={loadingStatus || loadingConfig ? 'animate-spin' : ''} />
            <span>{isAr ? 'تحديث الحالة' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            disabled={saving || loadingConfig}
            onClick={() => void handleSave()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-60"
          >
            <Save size={14} />
            <span>
              {saving
                ? isAr
                  ? 'جارٍ الحفظ...'
                  : 'Saving...'
                : dirty
                  ? isAr
                    ? 'حفظ ونشر التغييرات*'
                    : 'Save & Publish*'
                  : isAr
                    ? 'حفظ ونشر'
                    : 'Save & Publish'}
            </span>
          </button>
        </div>
      </div>

      {/* Honest Codebase Audit Banner */}
      <div className="rounded-[var(--cmd-radius)] border border-amber-500/40 bg-amber-500/10 p-4 text-xs space-y-1.5">
        <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
          <AlertTriangle size={15} className="shrink-0" />
          <span>
            {isAr
              ? 'نتيجة فحص المشروع الحالية (تقرير صريح)'
              : 'Current Codebase Audit Status (Transparent Report)'}
          </span>
        </div>
        <p className="text-[var(--cmd-text)]/85 leading-relaxed">
          {isAr
            ? 'تمت إزالة جميع بطاقات أمازون ونون الترويجية الوهمية من الموقع بالكامل. عند فحص ملفات المشروع الحالية لم يُعثر على أي سكربتات Adsterra قديمة أو معرّفات وحدات إعلانية محفوظة داخل الكود (وكانت سكربتات abscloud.org / bauval.org قد حُذفت في جلسة سابقة). يمكنك الآن لصق أكواد Display Banner أو Native Banner الحقيقية من حسابك في Adsterra أدناه.'
            : 'All fake/decorative Amazon and noon cards have been completely removed. Inspection of the current codebase found zero remaining genuine Adsterra script tags or placement IDs (legacy abscloud.org / bauval.org scripts were deleted in an earlier session). Paste your genuine Adsterra Display Banner or Native Banner codes below to activate real monetization.'}
        </p>
      </div>

      {/* Connection Status + Real Reporting KPIs */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <TrendingUp size={16} className="text-[var(--cmd-primary)]" />
              <span>{isAr ? 'الإحصائيات والأرباح الحقيقية (Adsterra API v3)' : 'Real Revenue & Reporting (Adsterra API v3)'}</span>
            </h2>
            <p className="text-xs text-[var(--cmd-muted)]">
              {apiStatus?.configured
                ? isAr
                  ? 'متصل بخادم Adsterra Publisher API v3 باستخدام ADSTERRA_API_KEY على الخادم.'
                  : 'Connected to Adsterra Publisher API v3 via server-side ADSTERRA_API_KEY.'
                : isAr
                  ? 'غير متصل تلقائياً بعد: لم يتم تعيين ADSTERRA_API_KEY في متغيرات بيئة الخادم (أو Vercel Production). لن يتم عرض أي أرقام وهمية.'
                  : 'Not connected automatically yet: ADSTERRA_API_KEY is not set in server/Vercel Production environment variables. No simulated numbers are shown.'}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
              apiStatus?.configured
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
            }`}
          >
            {apiStatus?.configured ? <CheckCircle2 size={13} /> : <Lock size={13} />}
            <span>
              {apiStatus?.configured
                ? isAr
                  ? 'API متصل'
                  : 'API Connected'
                : isAr
                  ? 'بانتظار ADSTERRA_API_KEY'
                  : 'Awaiting ADSTERRA_API_KEY'}
            </span>
          </span>
        </div>

        {/* Date Filter & Group By */}
        <div className="flex flex-wrap items-end gap-3 text-xs">
          <label className="space-y-1">
            <span className="block font-medium text-[var(--cmd-muted)]">
              {isAr ? 'من تاريخ' : 'Start date'}
            </span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="block font-medium text-[var(--cmd-muted)]">
              {isAr ? 'إلى تاريخ' : 'End date'}
            </span>
            <input
              type="date"
              value={finishDate}
              onChange={(e) => setFinishDate(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="block font-medium text-[var(--cmd-muted)]">
              {isAr ? 'تجميع حسب' : 'Group by'}
            </span>
            <select
              value={groupBy}
              onChange={(e) =>
                setGroupBy(e.target.value as 'date' | 'placement' | 'domain' | 'country')
              }
              className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5"
            >
              <option value="date">{isAr ? 'التاريخ' : 'Date'}</option>
              <option value="placement">{isAr ? 'الوحدة الإعلانية (Placement)' : 'Placement'}</option>
              <option value="domain">{isAr ? 'النطاق (Domain)' : 'Domain'}</option>
              <option value="country">{isAr ? 'الدولة (Country)' : 'Country'}</option>
            </select>
          </label>
          <button
            type="button"
            disabled={loadingStats}
            onClick={() => void loadApiStatusAndStats({ fetchDomains: false })}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 font-semibold hover:border-[var(--cmd-primary)] cursor-pointer"
          >
            <RefreshCw size={13} className={loadingStats ? 'animate-spin' : ''} />
            <span>{isAr ? 'جلب التقرير الحقيقي' : 'Fetch Real Stats'}</span>
          </button>
        </div>

        {/* Real Metrics Grid — shows '—' honestly when API is not connected */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: isAr ? 'مرات الظهور' : 'Impressions', value: summary ? summary.impressions.toLocaleString() : '—' },
            { label: isAr ? 'النقرات' : 'Clicks', value: summary ? summary.clicks.toLocaleString() : '—' },
            { label: 'CTR', value: summary ? `${summary.ctr}%` : '—' },
            { label: 'CPM', value: summary ? `$${summary.cpm}` : '—' },
            { label: isAr ? 'الأرباح التقديرية' : 'Estimated Revenue', value: summary ? `$${summary.revenue}` : '—' },
            { label: isAr ? 'الوحدات النشطة' : 'Active Units', value: `${config.units.filter((u) => u.enabled).length} / ${validUnitsCount}` },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 space-y-1"
            >
              <span className="block text-[11px] text-[var(--cmd-muted)]">{kpi.label}</span>
              <span className="block font-mono text-base font-bold tabular-nums">{kpi.value}</span>
            </div>
          ))}
        </div>

        {statsError && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
            {statsError}
          </p>
        )}

        {!apiStatus?.configured && (
          <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-4 text-xs space-y-2">
            <p className="font-semibold">
              {isAr
                ? 'متطلبات تفعيل التقارير التلقائية:'
                : 'Requirements to enable automatic live reporting:'}
            </p>
            <ol className="list-decimal ps-5 space-y-1 text-[var(--cmd-muted)] leading-relaxed">
              <li>
                {isAr
                  ? 'افتح لوحة ناشر Adsterra → قسم API → أنشئ رمز API Token حقيقي.'
                  : 'Open Adsterra Publisher Dashboard → API section → generate your API token.'}
              </li>
              <li>
                {isAr
                  ? 'أضف متغير البيئة التالي في الخادم أو Vercel Production (لا تضعه أبداً في المتصفح أو Firestore):'
                  : 'Add the following server-side environment variable in Vercel Production (never expose in browser or Firestore):'}{' '}
                <code dir="ltr" className="rounded bg-[var(--cmd-surface)] px-1.5 py-0.5 font-mono text-[var(--cmd-text)]">
                  ADSTERRA_API_KEY
                </code>
              </li>
              <li>
                {isAr
                  ? 'أعد النشر (Redeploy) ثم اضغط «جلب التقرير الحقيقي» أعلاه.'
                  : 'Redeploy and click Fetch Real Stats above.'}
              </li>
            </ol>
            <a
              href="https://publishers.adsterra.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--cmd-primary)] hover:underline"
            >
              <span>{isAr ? 'فتح لوحة ناشر Adsterra' : 'Open Adsterra Publisher Dashboard'}</span>
              <ExternalLink size={12} />
            </a>
          </div>
        )}

        {/* Real Rows Table when connected */}
        {stats?.configured && (
          <div className="overflow-x-auto rounded-xl border border-[var(--cmd-border)]">
            <table className="w-full text-xs">
              <thead className="bg-[var(--cmd-bg)] text-[var(--cmd-muted)]">
                <tr>
                  <th className="px-3 py-2 text-start font-semibold">{groupBy}</th>
                  <th className="px-3 py-2 text-end font-semibold">{isAr ? 'الظهور' : 'Impressions'}</th>
                  <th className="px-3 py-2 text-end font-semibold">{isAr ? 'النقرات' : 'Clicks'}</th>
                  <th className="px-3 py-2 text-end font-semibold">CTR</th>
                  <th className="px-3 py-2 text-end font-semibold">CPM</th>
                  <th className="px-3 py-2 text-end font-semibold">{isAr ? 'الإيراد' : 'Revenue'}</th>
                </tr>
              </thead>
              <tbody>
                {stats.rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-5 text-center text-[var(--cmd-muted)]">
                      {isAr
                        ? 'لا توجد بيانات فعلية من Adsterra لهذه الفترة.'
                        : 'No actual data returned by Adsterra for this date range.'}
                    </td>
                  </tr>
                ) : (
                  stats.rows.slice(0, 60).map((row, idx) => (
                    <tr key={idx} className="border-t border-[var(--cmd-border)] font-mono">
                      <td className="px-3 py-2 text-start">
                        {row.date ?? row.placement ?? row.domain ?? row.country ?? '—'}
                      </td>
                      <td className="px-3 py-2 text-end">{row.impressions.toLocaleString()}</td>
                      <td className="px-3 py-2 text-end">{row.clicks.toLocaleString()}</td>
                      <td className="px-3 py-2 text-end">{row.ctr}%</td>
                      <td className="px-3 py-2 text-end">${row.cpm}</td>
                      <td className="px-3 py-2 text-end font-semibold">${row.revenue}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Synced Domains & Placements from Real API */}
        {(domains.length > 0 || placements.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 space-y-1.5">
              <span className="block font-semibold">
                {isAr ? `النطاقات المسجلة في Adsterra (${domains.length})` : `Adsterra Domains (${domains.length})`}
              </span>
              <ul className="space-y-1 font-mono text-[11px] text-[var(--cmd-muted)]">
                {domains.map((d) => (
                  <li key={d.id}>
                    #{d.id} · {d.title}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 space-y-1.5">
              <span className="block font-semibold">
                {isAr ? `الوحدات المسجلة في Adsterra (${placements.length})` : `Adsterra Placements (${placements.length})`}
              </span>
              <ul className="space-y-1 font-mono text-[11px] text-[var(--cmd-muted)] max-h-40 overflow-y-auto">
                {placements.map((p) => (
                  <li key={p.id}>
                    #{p.id} (dom #{p.domain_id}) · {p.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Global Controls & Safe Ad Units */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <label className="flex items-start gap-3 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={config.globalEnabled}
              onChange={(e) =>
                mutateConfig((prev) => ({ ...prev, globalEnabled: e.target.checked }))
              }
            />
            <span className="space-y-0.5">
              <span className="block font-semibold">
                {isAr ? 'تفعيل الإعلانات الحقيقية في الموقع' : 'Enable Real Ads Globally'}
              </span>
              <span className="block text-[var(--cmd-muted)]">
                {isAr
                  ? 'لا يظهر أي إعلان للزوار ما لم توجد وحدة Adsterra حقيقية ومفعّلة.'
                  : 'Nothing renders on the live site unless a genuine Adsterra unit is enabled.'}
              </span>
            </span>
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={config.requireMarketingConsent}
              onChange={(e) =>
                mutateConfig((prev) => ({ ...prev, requireMarketingConsent: e.target.checked }))
              }
            />
            <span className="space-y-0.5">
              <span className="block font-semibold">
                {isAr
                  ? 'ربط تحميل السكربتات بموافقة التسويق'
                  : 'Gate Ad Scripts on Marketing Consent'}
              </span>
              <span className="block text-[var(--cmd-muted)]">
                {isAr
                  ? 'يوصى بتركه مفعلاً للامتثال الكامل لسياسة الخصوصية.'
                  : 'Recommended ON to strictly honor visitor cookie consent.'}
              </span>
            </span>
          </label>
        </div>

        {/* Add Real Adsterra Snippet */}
        <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-4 space-y-3 text-xs">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <Plus size={15} className="text-[var(--cmd-primary)]" />
            <span>
              {isAr
                ? 'إضافة وحدة Adsterra حقيقية (Banner / Native Banner فقط)'
                : 'Add Genuine Adsterra Unit (Banner / Native Banner Only)'}
            </span>
          </h3>
          <p className="text-[var(--cmd-muted)] leading-relaxed">
            {isAr
              ? 'الصق كود Display Banner (atOptions + invoke.js) أو Native Banner (container-* + invoke.js) كما يظهر تماماً في لوحة Adsterra. تُرفض تلقائياً أكواد Popunder و Smartlink وأي نطاق قمار أو إعادة توجيه.'
              : 'Paste your exact Display Banner (atOptions + invoke.js) or Native Banner (container-* + invoke.js) code from Adsterra. Popunder, Smartlink, gambling, and redirect scripts are rejected automatically.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={snippetLabel}
              onChange={(e) => setSnippetLabel(e.target.value)}
              placeholder={isAr ? 'تسمية الوحدة (مثلاً: أعلى الرئيسية)' : 'Unit label (e.g., Top Home)'}
              className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3"
            />
            <input
              dir="ltr"
              type="text"
              value={snippetPlacementId}
              onChange={(e) => setSnippetPlacementId(e.target.value)}
              placeholder={isAr ? 'Placement ID من Adsterra (اختياري)' : 'Adsterra Placement ID (optional)'}
              className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-mono"
            />
            <select
              value={snippetPosition}
              onChange={(e) => setSnippetPosition(e.target.value as AdUnitPosition)}
              className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3"
            >
              <option value="top">{isAr ? 'الموضع: أعلى الموقع' : 'Position: Top'}</option>
              <option value="mid">{isAr ? 'الموضع: منتصف الصفحة' : 'Position: Mid'}</option>
              <option value="bottom">{isAr ? 'الموضع: أسفل الصفحة' : 'Position: Bottom'}</option>
            </select>
          </div>

          <textarea
            dir="ltr"
            rows={4}
            value={snippetText}
            onChange={(e) => setSnippetText(e.target.value)}
            placeholder={`<script type="text/javascript">\n  atOptions = { 'key': '...', 'format': 'iframe', 'height': 90, 'width': 728, 'params': {} };\n</script>\n<script type="text/javascript" src="//www.highperformanceformat.com/.../invoke.js"></script>`}
            className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3 font-mono text-[11px]"
          />

          {snippetError && (
            <p className="text-red-600 dark:text-red-400 font-medium">{snippetError}</p>
          )}

          <button
            type="button"
            onClick={handleImportSnippet}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            <Plus size={14} />
            <span>{isAr ? 'تحليل وإضافة الوحدة' : 'Validate & Add Unit'}</span>
          </button>
        </div>

        {/* Active Units List */}
        <div className="space-y-2.5">
          <h3 className="font-semibold text-sm">
            {isAr
              ? `الوحدات الإعلانية المضافة (${config.units.length})`
              : `Configured Ad Units (${config.units.length})`}
          </h3>
          {config.units.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--cmd-border)] p-5 text-center text-xs text-[var(--cmd-muted)]">
              {isAr
                ? 'لا توجد وحدات إعلانية حقيقية مضافة بعد — الموقع حالياً خالٍ من الإعلانات الخارجية.'
                : 'No genuine ad units configured yet — the public site currently renders zero external ads.'}
            </p>
          ) : (
            <div className="space-y-2">
              {config.units.map((unit) => (
                <div
                  key={unit.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{unit.label}</span>
                      <span className="rounded bg-[var(--cmd-surface)] px-1.5 py-0.5 font-mono text-[10px]">
                        {unit.format === 'native_banner'
                          ? 'NATIVE'
                          : `${unit.width}×${unit.height}`}
                      </span>
                      {unit.placementId && (
                        <span className="font-mono text-[11px] text-[var(--cmd-muted)]">
                          ID: {unit.placementId}
                        </span>
                      )}
                    </div>
                    <span dir="ltr" className="block truncate font-mono text-[11px] text-[var(--cmd-muted)]">
                      {unit.scriptUrl}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label="Ad unit position"
                      value={unit.position}
                      onChange={(e) =>
                        mutateConfig((prev) => ({
                          ...prev,
                          units: prev.units.map((u) =>
                            u.id === unit.id
                              ? { ...u, position: e.target.value as AdUnitPosition }
                              : u
                          ),
                        }))
                      }
                      className="min-h-[32px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2"
                    >
                      <option value="top">{isAr ? 'أعلى' : 'Top'}</option>
                      <option value="mid">{isAr ? 'وسط' : 'Mid'}</option>
                      <option value="bottom">{isAr ? 'أسفل' : 'Bottom'}</option>
                    </select>

                    <label className="inline-flex items-center gap-1.5 cursor-pointer px-2">
                      <input
                        type="checkbox"
                        checked={unit.enabled}
                        onChange={(e) =>
                          mutateConfig((prev) => ({
                            ...prev,
                            units: prev.units.map((u) =>
                              u.id === unit.id ? { ...u, enabled: e.target.checked } : u
                            ),
                          }))
                        }
                      />
                      <span>{unit.enabled ? (isAr ? 'مفعّل' : 'On') : isAr ? 'معطّل' : 'Off'}</span>
                    </label>

                    {confirmDeleteUnitId === unit.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            mutateConfig((prev) => ({
                              ...prev,
                              units: prev.units.filter((u) => u.id !== unit.id),
                            }));
                            setConfirmDeleteUnitId(null);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white cursor-pointer"
                        >
                          {isAr ? 'تأكيد الحذف' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteUnitId(null)}
                          className="rounded-lg border border-[var(--cmd-border)] px-2 py-1 cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Delete unit"
                        onClick={() => setConfirmDeleteUnitId(unit.id)}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Brand Safety, Honest API Limitations & Support Escalation */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold flex items-center gap-2">
            <ShieldCheck size={16} className="text-[var(--cmd-primary)]" />
            <span>
              {isAr
                ? 'جودة الإعلانات والأمان العائلي وحدود الشبكة الفعلية'
                : 'Ad Quality, Brand Safety & Honest Network Limitations'}
            </span>
          </h2>
          <p className="text-xs text-[var(--cmd-muted)]">
            {isAr
              ? 'لا نضيف أزرار فلترة وهمية. كل بند أدناه يوضّح بدقة ما يفرضه الكود فعلياً وما لا توفره Adsterra عبر API.'
              : 'No fake filtering toggles. Every row below transparently marks what is enforced in code versus what requires Adsterra Dashboard or Support.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {ADSTERRA_NETWORK_LIMITATIONS.map((item) => {
            const isLocal = item.enforcedWhere === 'local_code';
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold flex items-center gap-1.5">
                    {isLocal ? (
                      <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                    ) : (
                      <ShieldAlert size={14} className="text-amber-600 shrink-0" />
                    )}
                    <span>{isAr ? item.labelAr : item.labelEn}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isLocal
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {isLocal
                      ? isAr
                        ? 'مُفعّل بالكود'
                        : 'Local Code'
                      : isAr
                        ? 'لوحة Adsterra / الدعم فقط'
                        : 'Dashboard / Support Only'}
                  </span>
                </div>
                <p className="text-[var(--cmd-muted)] leading-relaxed">
                  {isAr ? item.detailAr : item.detailEn}
                </p>
              </div>
            );
          })}
        </div>

        {/* Owner self-tracked Dashboard Notes (explicitly labeled self-reported!) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <span className="block font-semibold">
              {isAr
                ? 'تصنيف الموقع المسجّل في لوحة Adsterra (توثيق يدوي)'
                : 'Adsterra Dashboard Website Category (self-reported note)'}
            </span>
            <input
              type="text"
              maxLength={180}
              value={config.websiteCategoryNote}
              onChange={(e) =>
                mutateConfig((prev) => ({ ...prev, websiteCategoryNote: e.target.value }))
              }
              placeholder={
                isAr
                  ? 'مثال: Mainstream / Education — تم التحقق منه يدوياً'
                  : 'e.g., Mainstream / Education — manually verified'
              }
              className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
            />
          </label>
          <label className="space-y-1">
            <span className="block font-semibold">
              {isAr
                ? 'حالة خيار BOOST CPM في لوحة Adsterra (توثيق يدوي)'
                : 'Adsterra BOOST CPM Status (self-reported — not readable via API)'}
            </span>
            <select
              value={config.boostCpmStatus}
              onChange={(e) =>
                mutateConfig((prev) => ({
                  ...prev,
                  boostCpmStatus: e.target.value as BoostCpmSelfReportedStatus,
                }))
              }
              className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
            >
              <option value="unknown">{isAr ? 'غير مُتحقّق بعد (يرجى الفحص)' : 'Not yet verified'}</option>
              <option value="disabled_reported">
                {isAr ? 'مُعطّل (آمن — Mainstream فقط)' : 'Disabled (safer — Mainstream only)'}
              </option>
              <option value="enabled_reported">
                {isAr ? 'مُفعّل (تحذير: قد يسمح بمخزون غير مناسب)' : 'Enabled (warning: may allow risky ads)'}
              </option>
            </select>
          </label>
        </div>

        {/* Support Escalation Message */}
        <div className="rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-4 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              {isAr
                ? 'رسالة جاهزة لإرسالها إلى دعم Adsterra (للحظر الصارم)'
                : 'Ready-to-Send Adsterra Support Escalation Template'}
            </span>
            <button
              type="button"
              onClick={() => void handleCopySupportTemplate()}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-semibold cursor-pointer hover:border-[var(--cmd-primary)]"
            >
              {copiedTemplate ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedTemplate ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ الرسالة' : 'Copy Template'}</span>
            </button>
          </div>
          <pre
            dir={isAr ? 'rtl' : 'ltr'}
            className="whitespace-pre-wrap rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3 text-[11px] leading-relaxed font-sans max-h-56 overflow-y-auto"
          >
            {isAr ? ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_AR : ADSTERRA_SUPPORT_ESCALATION_TEMPLATE_EN}
          </pre>
        </div>
      </div>

      {/* Optional Disclosed Affiliate Links (Zero Fabricated Amazon Cards) */}
      <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold flex items-center gap-2">
            <Link2 size={16} className="text-[var(--cmd-primary)]" />
            <span>
              {isAr
                ? 'روابط التسويق بالعمولة المصرّح بها (اختياري — مثل Amazon Associates)'
                : 'Approved Disclosed Affiliate Links (Optional — e.g., Amazon Associates)'}
            </span>
          </h2>
          <p className="text-xs text-[var(--cmd-muted)] leading-relaxed">
            {isAr
              ? 'لا تُنشئ هذه اللوحة أي بطاقات أمازون أو نون وهمية. أضف هنا فقط روابط برامج تسويق بالعمولة معتمدة وحقيقية، وسيظهر معها وسم الإفصاح الإلزامي تلقائياً.'
              : 'Zero fake Amazon or noon cards are bundled. Add only real, approved affiliate program links here; every link renders with a mandatory disclosure label.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          <input
            type="text"
            value={affProgram}
            onChange={(e) => setAffProgram(e.target.value)}
            placeholder={isAr ? 'اسم البرنامج (مثلاً: Amazon Associates)' : 'Program name (e.g., Amazon Associates)'}
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
          />
          <input
            type="text"
            value={affLabelAr}
            onChange={(e) => setAffLabelAr(e.target.value)}
            placeholder={isAr ? 'عنوان العرض بالعربية' : 'Arabic label'}
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
          />
          <input
            dir="ltr"
            type="text"
            value={affLabelEn}
            onChange={(e) => setAffLabelEn(e.target.value)}
            placeholder={isAr ? 'عنوان العرض بالإنجليزية' : 'English label'}
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
          />
          <input
            dir="ltr"
            type="url"
            value={affUrl}
            onChange={(e) => setAffUrl(e.target.value)}
            placeholder="https://..."
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono sm:col-span-2"
          />
          <select
            value={affPosition}
            onChange={(e) => setAffPosition(e.target.value as AdUnitPosition)}
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
          >
            <option value="top">{isAr ? 'الموضع: أعلى' : 'Position: Top'}</option>
            <option value="mid">{isAr ? 'الموضع: وسط' : 'Position: Mid'}</option>
            <option value="bottom">{isAr ? 'الموضع: أسفل' : 'Position: Bottom'}</option>
          </select>
          <input
            type="text"
            value={affDisclosureAr}
            onChange={(e) => setAffDisclosureAr(e.target.value)}
            placeholder={isAr ? 'نص الإفصاح بالعربية' : 'Arabic disclosure'}
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
          />
          <input
            dir="ltr"
            type="text"
            value={affDisclosureEn}
            onChange={(e) => setAffDisclosureEn(e.target.value)}
            placeholder={isAr ? 'نص الإفصاح بالإنجليزية' : 'English disclosure'}
            className="min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
          />
          <button
            type="button"
            onClick={handleAddAffiliateLink}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-[var(--cmd-primary)] bg-[var(--cmd-bg)] px-4 font-semibold text-[var(--cmd-primary)] hover:bg-[var(--cmd-primary)] hover:text-[var(--cmd-on-primary)] cursor-pointer"
          >
            <Plus size={14} />
            <span>{isAr ? 'إضافة رابط مصرّح به' : 'Add Disclosed Link'}</span>
          </button>
        </div>

        {affError && <p className="text-xs text-red-600 dark:text-red-400 font-medium">{affError}</p>}

        {config.affiliateLinks.length > 0 && (
          <div className="space-y-2 text-xs">
            {config.affiliateLinks.map((link) => (
              <div
                key={link.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="font-semibold">
                    {isAr ? link.labelAr || link.labelEn : link.labelEn || link.labelAr}
                  </span>
                  <span className="block text-[11px] text-[var(--cmd-muted)]">
                    {link.programName} · {isAr ? link.disclosureAr : link.disclosureEn}
                  </span>
                  <span dir="ltr" className="block truncate font-mono text-[11px] text-[var(--cmd-muted)]">
                    {link.url}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={link.enabled}
                      onChange={(e) =>
                        mutateConfig((prev) => ({
                          ...prev,
                          affiliateLinks: prev.affiliateLinks.map((a) =>
                            a.id === link.id ? { ...a, enabled: e.target.checked } : a
                          ),
                        }))
                      }
                    />
                    <span>{link.enabled ? (isAr ? 'مفعّل' : 'On') : isAr ? 'معطّل' : 'Off'}</span>
                  </label>
                  {confirmDeleteAffId === link.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        mutateConfig((prev) => ({
                          ...prev,
                          affiliateLinks: prev.affiliateLinks.filter((a) => a.id !== link.id),
                        }));
                        setConfirmDeleteAffId(null);
                      }}
                      className="rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white cursor-pointer"
                    >
                      {isAr ? 'تأكيد' : 'Confirm'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label="Delete affiliate link"
                      onClick={() => setConfirmDeleteAffId(link.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
