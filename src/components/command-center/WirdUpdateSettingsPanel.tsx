import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Plus,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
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
    window.setTimeout(() => setFeedback(null), 3200);
  };

  const handleCopyText = async (text: string, target: 'url' | 'json') => {
    try {
      await navigator.clipboard.writeText(text);
      if (target === 'url') {
        setCopiedUrl(true);
        window.setTimeout(() => setCopiedUrl(false), 2000);
      } else {
        setCopiedJson(true);
        window.setTimeout(() => setCopiedJson(false), 2000);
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
    setSaving(true);
    setErrorMsg(null);
    try {
      const clean = await saveWirdUpdateManifest(normalizeWirdUpdateManifest(draft), ownerUid);
      dirtyRef.current = false;
      setDraftRaw(clean);
      onSaved?.(clean);
      showTempMessage(
        isAr
          ? 'تم نشر تحديث تطبيق وِرد لجميع زوار الموقع بنجاح.'
          : 'WIRD update published live to all visitors.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر حفظ التحديث في قاعدة البيانات.'
          : 'Failed to save update manifest.'
      );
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
            type="url"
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
            type="url"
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
          </div>
        </div>
      </div>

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
