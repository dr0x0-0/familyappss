import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  FolderOpen,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  listBlobWarehouse,
  type BlobUnconfiguredReason,
  type BlobWarehouseItem,
} from '../../services/blobService';
import type { Language } from '../../types/ecosystem';
import {
  DEFAULT_WIRD_UPDATE_MANIFEST,
  formatWirdUpdateJson,
  normalizeWirdUpdateManifest,
  parseWirdUpdateJson,
  WIRD_DIRECT_APK_URL,
  WIRD_DOWNLOAD_PAGE_URL,
  WIRD_JSON_LIVE_URL,
  WIRD_PAGE_URL,
  WIRD_UPDATE_CONSTRAINTS,
  type WirdUpdateManifest,
} from '../../utils/wirdUpdate';
import {
  saveWirdUpdateManifest,
  subscribeWirdUpdateManifest,
} from '../../services/appUpdatesService';
import { formatCloudError } from '../../services/firestoreService';

interface WirdUpdateSettingsPanelProps {
  lang: Language;
  ownerUid: string;
  onSaved?: (manifest: WirdUpdateManifest) => void;
}

export const WirdUpdateSettingsPanel: React.FC<WirdUpdateSettingsPanelProps> = ({
  lang,
  ownerUid,
  onSaved,
}) => {
  const isAr = lang === 'ar';
  const [draft, setDraftRaw] = useState<WirdUpdateManifest>(DEFAULT_WIRD_UPDATE_MANIFEST);
  const dirtyRef = React.useRef(false);
  const setDraft: React.Dispatch<React.SetStateAction<WirdUpdateManifest>> = (value) => {
    dirtyRef.current = true;
    setDraftRaw(value);
  };
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [blobPickerOpen, setBlobPickerOpen] = useState(false);
  const [blobLoading, setBlobLoading] = useState(false);
  const [blobConfigured, setBlobConfigured] = useState(true);
  const [blobReason, setBlobReason] = useState<BlobUnconfiguredReason>('missing_token');
  const [blobItems, setBlobItems] = useState<BlobWarehouseItem[]>([]);
  const [blobError, setBlobError] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const copiedUrlTimerRef = useRef<number | null>(null);
  const copiedJsonTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (copiedUrlTimerRef.current !== null) window.clearTimeout(copiedUrlTimerRef.current);
      if (copiedJsonTimerRef.current !== null) window.clearTimeout(copiedJsonTimerRef.current);
    };
  }, []);

  const openBlobPicker = async () => {
    setBlobPickerOpen(true);
    setBlobLoading(true);
    setBlobError(null);
    try {
      const res = await listBlobWarehouse({ limit: 100 });
      setBlobConfigured(res.configured);
      setBlobReason(res.reason || 'missing_token');
      setBlobItems(res.blobs.filter((item) => item.kind === 'package' || item.kind === 'archive'));
    } catch (err) {
      setBlobError(err instanceof Error ? err.message : String(err));
    } finally {
      setBlobLoading(false);
    }
  };

  useEffect(() => {
    const unsub = subscribeWirdUpdateManifest((remote) => {
      if (!dirtyRef.current) {
        setDraftRaw(remote);
      }
    });
    return () => unsub();
  }, []);

  const jsonPreview = useMemo(() => formatWirdUpdateJson(draft), [draft]);

  const showTempMessage = (msg: string) => {
    setFeedback(msg);
    setErrorMsg(null);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      feedbackTimerRef.current = null;
    }, 3200);
  };

  const handleCopyText = async (text: string, target: 'url' | 'json') => {
    try {
      await navigator.clipboard.writeText(text);
      if (target === 'url') {
        setCopiedUrl(true);
        if (copiedUrlTimerRef.current !== null) window.clearTimeout(copiedUrlTimerRef.current);
        copiedUrlTimerRef.current = window.setTimeout(() => {
          setCopiedUrl(false);
          copiedUrlTimerRef.current = null;
        }, 2000);
      } else {
        setCopiedJson(true);
        if (copiedJsonTimerRef.current !== null) window.clearTimeout(copiedJsonTimerRef.current);
        copiedJsonTimerRef.current = window.setTimeout(() => {
          setCopiedJson(false);
          copiedJsonTimerRef.current = null;
        }, 2000);
      }
    } catch {
      setErrorMsg(isAr ? 'تعذر النسخ التلقائي — انسخ يدوياً.' : 'Clipboard copy unavailable.');
    }
  };

  const handleDownloadJsonFile = () => {
    const blob = new Blob([`${jsonPreview}\n`], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'version.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showTempMessage(isAr ? 'تم تحميل ملف version.json بنجاح' : 'Downloaded version.json');
  };

  const handleApplyImport = () => {
    const parsed = parseWirdUpdateJson(importText);
    if (!parsed.manifest) {
      setErrorMsg(
        isAr
          ? `صيغة JSON غير صحيحة: ${parsed.error || ''}`
          : `Invalid JSON: ${parsed.error || ''}`
      );
      return;
    }
    setDraft(parsed.manifest);
    setShowImport(false);
    setImportText('');
    setErrorMsg(null);
    showTempMessage(
      isAr ? 'تم استيراد بيانات JSON — اضغط حفظ ونشر لاعتمادها.' : 'Imported JSON — click Save & Publish.'
    );
  };

  const handlePublish = async () => {
    const normalized = normalizeWirdUpdateManifest(draft);
    if (!normalized.websiteUrl.startsWith('https://')) {
      setErrorMsg(
        isAr
          ? 'رابط صفحة وِرد (websiteUrl) يجب أن يبدأ بـ https://'
          : 'websiteUrl must start with https://'
      );
      return;
    }
    if (!normalized.downloadUrl.startsWith('https://')) {
      setErrorMsg(
        isAr
          ? 'رابط التحميل (downloadUrl) يجب أن يبدأ بـ https://'
          : 'downloadUrl must start with https://'
      );
      return;
    }
    if (!normalized.title.trim() || !normalized.updateMessage.trim()) {
      setErrorMsg(
        isAr
          ? 'يرجى إدخال عنوان التحديث ورسالته.'
          : 'Please enter both the update title and message.'
      );
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      const clean = await saveWirdUpdateManifest(normalized, ownerUid);
      dirtyRef.current = false;
      setDraftRaw(clean);
      onSaved?.(clean);
      showTempMessage(
        isAr
          ? 'تم نشر تحديث تطبيق وِرد لجميع زوار الموقع بنجاح.'
          : 'WIRD update published live to all visitors.'
      );
    } catch (err) {
      setErrorMsg(formatCloudError(err, isAr));
    } finally {
      setSaving(false);
    }
  };

  const handleHighlightChange = (index: number, value: string) => {
    setDraft((prev) => {
      const next = [...prev.highlights];
      next[index] = value;
      return { ...prev, highlights: next };
    });
  };

  const handleAddHighlight = () => {
    setDraft((prev) => {
      if (prev.highlights.length >= WIRD_UPDATE_CONSTRAINTS.maxHighlights) return prev;
      return { ...prev, highlights: [...prev.highlights, ''] };
    });
  };

  const handleRemoveHighlight = (index: number) => {
    setDraft((prev) => {
      const next = prev.highlights.filter((_, i) => i !== index);
      return { ...prev, highlights: next.length > 0 ? next : [''] };
    });
  };

  return (
    <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-5 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--cmd-border)] pb-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold flex items-center gap-2">
            <FileJson size={18} className="text-[var(--cmd-primary)]" />
            <span>
              {isAr
                ? 'ملف تحديثات تطبيق وِرد (version.json)'
                : 'WIRD App Update Manifest (version.json)'}
            </span>
          </h2>
          <p className="text-[var(--cmd-muted)] max-w-2xl leading-relaxed">
            {isAr
              ? 'اربط تطبيق وِرد برابط JSON المباشر أدناه للتحقق من الإصدارات الجديدة. عند الحفظ والنشر يظهر التحديث فوراً في صفحة تطبيق وِرد، كما يمكنك تحميل ملف version.json المحدّث بضغطة واحدة.'
              : 'Connect the WIRD app to the live JSON URL below for update checks. Saving publishes the release card live on the WIRD page, and you can download version.json anytime.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowImport((v) => !v)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold hover:border-[var(--cmd-primary)] cursor-pointer"
        >
          <Upload size={14} />
          <span>{isAr ? 'استيراد JSON' : 'Paste JSON'}</span>
        </button>
      </div>

      {/* Live JSON Endpoint Box */}
      <div className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5 space-y-2">
        <span className="block font-semibold">
          {isAr ? 'رابط ملف التحديثات المباشر لربطه داخل تطبيق وِرد:' : 'Direct JSON URL for WIRD app:'}
        </span>
        <div className="flex flex-wrap gap-2">
          <input
            dir="ltr"
            type="text"
            readOnly
            value={WIRD_JSON_LIVE_URL}
            className="min-h-[36px] flex-1 min-w-[220px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-mono"
          />
          <button
            type="button"
            onClick={() => void handleCopyText(WIRD_JSON_LIVE_URL, 'url')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
          >
            {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
            <span>{copiedUrl ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الرابط' : 'Copy URL')}</span>
          </button>
          <a
            href={WIRD_JSON_LIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-semibold hover:border-[var(--cmd-primary)]"
          >
            <ExternalLink size={14} />
            <span>{isAr ? 'فتح الملف' : 'Open'}</span>
          </a>
        </div>
      </div>

      {/* Optional JSON Paste Importer */}
      {showImport && (
        <div className="rounded-lg border border-[var(--cmd-primary)]/40 bg-[var(--cmd-bg)] p-4 space-y-3">
          <label className="block font-semibold">
            {isAr ? 'الصق كود JSON الجديد هنا:' : 'Paste new JSON manifest:'}
          </label>
          <textarea
            dir="ltr"
            rows={7}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder={jsonPreview}
            className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3 font-mono text-[11px]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleApplyImport}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-4 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
            >
              <Check size={14} />
              <span>{isAr ? 'تطبيق القيم' : 'Apply JSON'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowImport(false);
                setImportText('');
              }}
              className="inline-flex min-h-[34px] items-center rounded-lg border border-[var(--cmd-border)] px-4 font-semibold cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Editable Manifest Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="space-y-1">
          <span className="font-semibold block">{isAr ? 'رقم البناء (versionCode)' : 'versionCode'}</span>
          <input
            dir="ltr"
            type="number"
            min={1}
            max={WIRD_UPDATE_CONSTRAINTS.maxVersionCode}
            value={draft.versionCode}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                versionCode: Math.max(1, Number(e.target.value) || 1),
              }))
            }
            className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold block">{isAr ? 'اسم الإصدار (versionName)' : 'versionName'}</span>
          <input
            dir="ltr"
            type="text"
            maxLength={WIRD_UPDATE_CONSTRAINTS.maxVersionNameLen}
            value={draft.versionName}
            onChange={(e) => setDraft((prev) => ({ ...prev, versionName: e.target.value }))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold block">{isAr ? 'تاريخ النشر (publishedAt)' : 'publishedAt'}</span>
          <input
            dir="ltr"
            type="date"
            value={draft.publishedAt}
            onChange={(e) => setDraft((prev) => ({ ...prev, publishedAt: e.target.value }))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
          />
        </label>
      </div>

      <label className="space-y-1 block">
        <span className="font-semibold block">{isAr ? 'عنوان التحديث (title)' : 'Update Title'}</span>
        <input
          dir="rtl"
          type="text"
          maxLength={WIRD_UPDATE_CONSTRAINTS.maxTitleLen}
          value={draft.title}
          onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
          className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
        />
      </label>

      <label className="space-y-1 block">
        <span className="font-semibold block">{isAr ? 'رسالة التحديث (updateMessage)' : 'Update Message'}</span>
        <textarea
          dir="rtl"
          rows={2}
          maxLength={WIRD_UPDATE_CONSTRAINTS.maxMessageLen}
          value={draft.updateMessage}
          onChange={(e) => setDraft((prev) => ({ ...prev, updateMessage: e.target.value }))}
          className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3"
        />
      </label>

      {/* Highlights List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">{isAr ? 'أبرز التحسينات (highlights)' : 'Highlights'}</span>
          <button
            type="button"
            onClick={handleAddHighlight}
            disabled={draft.highlights.length >= WIRD_UPDATE_CONSTRAINTS.maxHighlights}
            className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2.5 font-semibold cursor-pointer disabled:opacity-50"
          >
            <Plus size={13} />
            <span>{isAr ? 'إضافة ميزة' : 'Add Highlight'}</span>
          </button>
        </div>
        <div className="space-y-2">
          {draft.highlights.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                dir="rtl"
                type="text"
                maxLength={WIRD_UPDATE_CONSTRAINTS.maxHighlightLen}
                value={item}
                onChange={(e) => handleHighlightChange(idx, e.target.value)}
                className="min-h-[36px] flex-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
              <button
                type="button"
                aria-label={isAr ? 'حذف الميزة' : 'Remove highlight'}
                onClick={() => handleRemoveHighlight(idx)}
                className="inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-[var(--cmd-muted)] hover:text-red-500 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <span className="font-semibold block">{isAr ? 'رابط صفحة وِرد (websiteUrl)' : 'websiteUrl'}</span>
          <input
            dir="ltr"
            type="text"
            inputMode="url"
            maxLength={WIRD_UPDATE_CONSTRAINTS.maxUrlLen}
            value={draft.websiteUrl}
            onChange={(e) => setDraft((prev) => ({ ...prev, websiteUrl: e.target.value }))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
          />
          <button
            type="button"
            onClick={() => setDraft((prev) => ({ ...prev, websiteUrl: WIRD_PAGE_URL }))}
            className="text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
          >
            {isAr ? 'استخدام رابط صفحة وِرد الرسمية' : 'Use official WIRD page URL'}
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="font-semibold block">{isAr ? 'رابط التحميل (downloadUrl)' : 'downloadUrl'}</span>
          <input
            dir="ltr"
            type="text"
            inputMode="url"
            maxLength={WIRD_UPDATE_CONSTRAINTS.maxUrlLen}
            value={draft.downloadUrl}
            onChange={(e) => setDraft((prev) => ({ ...prev, downloadUrl: e.target.value }))}
            className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, downloadUrl: WIRD_DOWNLOAD_PAGE_URL }))}
              className="text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
            >
              {isAr ? 'بوابة التحميل بالموقع' : 'Site download page'}
            </button>
            <button
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, downloadUrl: WIRD_DIRECT_APK_URL }))}
              className="text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
            >
              {isAr ? 'رابط APK المباشر' : 'Direct APK URL'}
            </button>
            <button
              type="button"
              onClick={() => void openBlobPicker()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cmd-accent)] hover:underline cursor-pointer"
            >
              <FolderOpen size={12} />
              <span>{isAr ? 'اختيار من المستودع' : 'Pick from Blob'}</span>
            </button>
          </div>
        </div>
      </div>

      {blobPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setBlobPickerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">
                {isAr ? 'اختيار ملف APK أو حزمة من المستودع' : 'Pick APK or package from Blob'}
              </h3>
              <button
                type="button"
                aria-label={isAr ? 'إغلاق' : 'Close'}
                onClick={() => setBlobPickerOpen(false)}
                className="rounded-lg p-1 text-[var(--cmd-muted)] hover:text-[var(--cmd-text)] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            {blobError && (
              <p className="rounded-lg border border-red-400/50 bg-red-500/10 p-2.5 text-xs text-red-500">
                {blobError}
              </p>
            )}
            {blobLoading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--cmd-muted)]">
                <RefreshCw size={15} className="animate-spin" />
                <span>{isAr ? 'جارٍ تحميل الملفات...' : 'Loading files...'}</span>
              </div>
            ) : !blobConfigured ? (
              <p className="py-4 text-xs leading-relaxed text-[var(--cmd-muted)]">
                {blobReason === 'invalid_token'
                  ? isAr
                    ? 'التوكن الحالي (BLOB_READ_WRITE_TOKEN) مرفوض أو يخص مخزناً قديماً — راجع تبويب مستودع Blob لتحديثه، أو ألصق رابط التحميل مباشرة.'
                    : 'Current BLOB_READ_WRITE_TOKEN was rejected or belongs to a different store — check the Blob Warehouse tab to update it, or paste the URL directly.'
                  : blobReason === 'api_unavailable'
                    ? isAr
                      ? 'تعذر الوصول إلى ‎/api/blob/list‎ في هذه البيئة. يمكنك لصق رابط Blob مباشرة أعلاه.'
                      : 'Could not reach /api/blob/list in this environment. You can paste the direct Blob URL above.'
                    : isAr
                      ? 'المستودع غير مفعّل في هذه البيئة (بانتظار BLOB_READ_WRITE_TOKEN). يمكنك لصق رابط Blob مباشرة.'
                      : 'Blob store is not configured in this environment (missing BLOB_READ_WRITE_TOKEN). Paste the URL directly.'}
              </p>
            ) : blobItems.length === 0 ? (
              <p className="py-4 text-xs text-[var(--cmd-muted)]">
                {isAr ? 'لا توجد حزم APK أو ملفات مضغوطة في المستودع بعد.' : 'No packages or archives found in Blob storage.'}
              </p>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {blobItems.map((item) => (
                  <button
                    key={item.pathname}
                    type="button"
                    onClick={() => {
                      const rawTarget = item.downloadUrl || item.url;
                      const resolvedTarget =
                        rawTarget.startsWith('/') && typeof window !== 'undefined'
                          ? `${window.location.origin}${rawTarget}`
                          : rawTarget;
                      setDraft((prev) => ({
                        ...prev,
                        downloadUrl: resolvedTarget,
                      }));
                      setBlobPickerOpen(false);
                      showTempMessage(
                        isAr ? `تم ربط ${item.fileName} برابط التحميل` : `Linked ${item.fileName}`
                      );
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 py-2.5 text-start text-xs hover:border-[var(--cmd-primary)] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span dir="ltr" className="block truncate font-mono font-semibold">
                        {item.fileName}
                      </span>
                      <span dir="ltr" className="block truncate text-[11px] text-[var(--cmd-muted)]">
                        {item.pathname}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold uppercase text-[var(--cmd-primary)]">
                      {item.extension || item.kind}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live JSON Output */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">{isAr ? 'معاينة ملف version.json الجاهز:' : 'Generated version.json preview:'}</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleCopyText(jsonPreview, 'json')}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
            >
              {copiedJson ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedJson ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ JSON' : 'Copy JSON')}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadJsonFile}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-semibold cursor-pointer"
            >
              <Download size={13} />
              <span>{isAr ? 'تحميل version.json' : 'Download version.json'}</span>
            </button>
          </div>
        </div>
        <pre
          dir="ltr"
          className="overflow-x-auto rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-3.5 font-mono text-[11px] leading-relaxed"
        >
          {jsonPreview}
        </pre>
      </div>

      {errorMsg && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          {errorMsg}
        </p>
      )}
      {feedback && (
        <p className="rounded-lg border border-[var(--cmd-primary)]/30 bg-[var(--cmd-primary)]/10 px-3 py-2 text-xs font-medium text-[var(--cmd-primary)]">
          {feedback}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        <button
          type="button"
          disabled={saving}
          onClick={() => void handlePublish()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-6 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-60"
        >
          <Send size={14} />
          <span>
            {saving
              ? isAr
                ? 'جارٍ الحفظ والنشر...'
                : 'Publishing...'
              : isAr
              ? 'حفظ ونشر تحديث وِرد للموقع'
              : 'Save & Publish WIRD Update'}
          </span>
        </button>
      </div>
    </div>
  );
};
