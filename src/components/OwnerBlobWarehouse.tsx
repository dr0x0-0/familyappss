import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileArchive,
  FileCode2,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  KeyRound,
  Lock,
  Package,
  RefreshCw,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import type { Language } from '../types/ecosystem';
import { getOwnerCopy } from '../data/ownerTranslations';
import {
  buildDraftFromBlobItem,
  type BlobAccessLevel,
  type BlobItemKind,
  type BlobTokenMeta,
  type BlobWarehouseItem,
} from '../server/blobHelpers';
import type { ApplicationDraftInput } from '../utils/ownerPortal';
import {
  deleteBlobWarehouseItem,
  listBlobWarehouse,
  uploadFileToBlobWarehouse,
  type BlobTokenErrorKind,
  type BlobUnconfiguredReason,
} from '../services/blobService';
import { saveApplicationRecord } from '../services/firestoreService';

interface OwnerBlobWarehouseProps {
  lang: Language;
  ownerUid: string;
  onCreateAppDraft: (draft: ApplicationDraftInput) => void;
  onAfterBatchImport: () => Promise<void>;
  onToast: (msg: string) => void;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / Math.pow(1024, idx);
  return `${value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

function toCopyablePublicUrl(rawUrl: string): string {
  if (rawUrl.startsWith('/') && typeof window !== 'undefined') {
    return `${window.location.origin}${rawUrl}`;
  }
  return rawUrl;
}

export const OwnerBlobWarehouse: React.FC<OwnerBlobWarehouseProps> = ({
  lang,
  ownerUid,
  onCreateAppDraft,
  onAfterBatchImport,
  onToast,
}) => {
  const copy = getOwnerCopy(lang).console.blob;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState<boolean>(false);
  const [storeAccess, setStoreAccess] = useState<BlobAccessLevel | 'unknown'>('unknown');
  const [unconfiguredReason, setUnconfiguredReason] =
    useState<BlobUnconfiguredReason>('missing_token');
  const [tokenErrorKind, setTokenErrorKind] = useState<BlobTokenErrorKind | null>(null);
  const [tokenMeta, setTokenMeta] = useState<BlobTokenMeta | null>(null);
  const [items, setItems] = useState<BlobWarehouseItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeletePath, setConfirmDeletePath] = useState<string | null>(null);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | BlobItemKind>('all');
  const [uploadFolder, setUploadFolder] = useState('apps');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [batchImporting, setBatchImporting] = useState(false);

  const loadWarehouse = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await listBlobWarehouse({ limit: 150 });
      setConfigured(data.configured);
      setStoreAccess(data.access || 'unknown');
      setUnconfiguredReason(data.reason || 'missing_token');
      setTokenErrorKind(data.tokenErrorKind || null);
      setTokenMeta(data.tokenMeta || null);
      setItems(data.blobs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWarehouse();
  }, [loadWarehouse]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.fileName.toLowerCase().includes(q) ||
          item.pathname.toLowerCase().includes(q) ||
          item.suggestedTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, kindFilter, searchQuery]);

  const totalSize = useMemo(
    () => items.reduce((sum, item) => sum + (item.size || 0), 0),
    [items]
  );

  const handleUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setUploadProgress(0);
    try {
      const uploaded = await uploadFileToBlobWarehouse(
        file,
        uploadFolder,
        (pct) => {
          setUploadProgress(pct);
        },
        storeAccess
      );
      if (uploaded.access) {
        setStoreAccess(uploaded.access);
      }
      setItems((prev) => [uploaded, ...prev.filter((p) => p.pathname !== uploaded.pathname)]);
      onToast(
        lang === 'ar'
          ? `تم رفع ${uploaded.fileName} إلى مستودع Blob (${uploaded.access === 'private' ? 'خاص محمي' : 'عام'})`
          : `Uploaded ${uploaded.fileName} to Blob storage (${uploaded.access})`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setUploadProgress(null);
    }
  };

  const handleCopyUrl = async (rawUrl: string) => {
    const fullUrl = toCopyablePublicUrl(rawUrl);
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(rawUrl);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedUrl(null);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // Ignore restricted clipboard
    }
  };

  const handleDeleteItem = async (item: BlobWarehouseItem) => {
    setErrorMsg(null);
    setDeletingPath(item.pathname);
    try {
      await deleteBlobWarehouseItem(item);
      setConfirmDeletePath(null);
      setItems((prev) => prev.filter((p) => p.pathname !== item.pathname));
      setSelectedPaths((prev) => {
        const next = new Set(prev);
        next.delete(item.pathname);
        return next;
      });
      onToast(lang === 'ar' ? `تم حذف ${item.fileName}` : `Deleted ${item.fileName}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setDeletingPath(null);
    }
  };

  const toggleSelect = (pathname: string) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(pathname)) next.delete(pathname);
      else next.add(pathname);
      return next;
    });
  };

  const handleBatchImport = async () => {
    const chosen = items.filter((item) => selectedPaths.has(item.pathname));
    if (chosen.length === 0) return;
    setBatchImporting(true);
    setErrorMsg(null);
    try {
      for (const blobItem of chosen) {
        const draft = buildDraftFromBlobItem(blobItem);
        await saveApplicationRecord(draft, ownerUid);
      }
      await onAfterBatchImport();
      setSelectedPaths(new Set());
      onToast(
        lang === 'ar'
          ? `تم استيراد ${chosen.length} تطبيقات إلى دليل الموقع`
          : `Imported ${chosen.length} apps into live catalog`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBatchImporting(false);
    }
  };

  const renderKindIcon = (kind: BlobItemKind) => {
    switch (kind) {
      case 'image':
        return <ImageIcon size={16} className="text-[var(--fa-accent)] shrink-0" />;
      case 'video':
        return <Video size={16} className="text-amber-500 shrink-0" />;
      case 'archive':
        return <FileArchive size={16} className="text-[var(--fa-primary)] shrink-0" />;
      case 'package':
        return <Package size={16} className="text-[var(--fa-primary)] shrink-0" />;
      default:
        return <FileCode2 size={16} className="text-[var(--fa-muted)] shrink-0" />;
    }
  };

  return (
    <div data-testid="owner-blob-warehouse" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold">{copy.heading}</h1>
            {configured && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--fa-primary)]">
                <CheckCircle2 size={14} aria-hidden="true" />
                {copy.connectedBadge}
              </span>
            )}
            {configured && storeAccess === 'private' && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[var(--fa-accent)]/40 bg-[var(--fa-accent)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--fa-accent)]">
                <Lock size={11} aria-hidden="true" />
                <span>
                  {lang === 'ar'
                    ? 'مخزن خاص (Private · توقيع تلقائي للزوار)'
                    : 'Private Store · Auto-Signed Delivery'}
                </span>
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--fa-muted)]">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadWarehouse}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 text-xs font-semibold hover:border-[var(--fa-accent)] cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>{copy.refreshBtn}</span>
          </button>

          {configured && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleUploadChange}
                className="sr-only"
                aria-label={copy.uploadBtn}
              />
              <button
                type="button"
                disabled={uploadProgress !== null}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--fa-primary)] px-4 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
              >
                <Upload size={14} />
                <span>
                  {uploadProgress !== null ? `${copy.uploading} ${uploadProgress}%` : copy.uploadBtn}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-xs text-red-500"
        >
          {errorMsg}
        </div>
      )}

      {/* Setup / diagnostic guide when BLOB_READ_WRITE_TOKEN is missing, invalid, or unreachable */}
      {!loading && !configured && (
        <div
          data-testid={
            unconfiguredReason === 'invalid_token'
              ? 'blob-invalid-token-guide'
              : 'blob-missing-token-guide'
          }
          className={`rounded-xl border bg-[var(--fa-surface)] p-6 space-y-4 ${
            unconfiguredReason === 'invalid_token'
              ? 'border-amber-500/70'
              : 'border-[var(--fa-accent)]'
          }`}
        >
          <div className="flex items-start gap-3">
            {unconfiguredReason === 'invalid_token' ? (
              <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5" />
            ) : (
              <KeyRound size={20} className="text-[var(--fa-accent)] shrink-0 mt-0.5" />
            )}
            <div className="space-y-3 min-w-0 flex-1">
              {unconfiguredReason === 'invalid_token' ? (
                <>
                  <h2 className="font-display text-lg font-semibold">
                    {tokenMeta?.format === 'client'
                      ? lang === 'ar'
                        ? 'التوكن المضاف في الأسرار هو توكن عميل وليس توكن الخادم (BLOB_READ_WRITE_TOKEN)'
                        : 'The configured token is a client token, not a server BLOB_READ_WRITE_TOKEN'
                      : tokenMeta?.storeMatchesExpected === false && tokenMeta.storeId
                        ? lang === 'ar'
                          ? 'التوكن المضاف في الأسرار يخص مخزناً قديماً أو مختلفاً عن مخزن الموقع الجديد'
                          : 'The configured token belongs to a different Blob store'
                        : tokenErrorKind === 'store_not_found'
                          ? lang === 'ar'
                            ? 'المخزن المرتبط بهذا التوكن غير موجود في Vercel'
                            : 'The Vercel Blob store for this token does not exist'
                          : tokenErrorKind === 'store_suspended'
                            ? lang === 'ar'
                              ? 'مخزن Vercel Blob معلق حالياً من لوحة Vercel'
                              : 'This Vercel Blob store is currently suspended'
                            : lang === 'ar'
                              ? 'تم العثور على BLOB_READ_WRITE_TOKEN في الأسرار لكن Vercel رفض الصلاحية (Access denied)'
                              : 'BLOB_READ_WRITE_TOKEN is present, but Vercel Blob returned Access denied'}
                  </h2>

                  <p className="text-xs text-[var(--fa-muted)] leading-relaxed">
                    {lang === 'ar'
                      ? 'المسارات البرمجية جاهزة ومتصلة، لكن التوكن المخزن حالياً في الأسرار (Secrets) لا يملك صلاحية القراءة على مستودع التطبيقات الجديد أو تم إلغاؤه من لوحة Vercel.'
                      : 'Server endpoints are active, but the BLOB_READ_WRITE_TOKEN currently stored in Secrets was rejected by Vercel Blob (wrong store, revoked token, or incomplete value).'}
                  </p>

                  {tokenMeta && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] p-3 text-xs">
                      <div>
                        <span className="block text-[var(--fa-muted)]">
                          {lang === 'ar' ? 'معرّف المخزن في التوكن الحالي' : 'Active Token Store ID'}
                        </span>
                        <code dir="ltr" className="font-mono font-semibold text-amber-600">
                          {tokenMeta.storeId
                            ? `store_${tokenMeta.storeId}`
                            : tokenMeta.format === 'client'
                              ? 'vercel_blob_client_* (غير مدعوم كـ RW)'
                              : lang === 'ar'
                                ? 'صيغة غير معروفة / ناقصة'
                                : 'Unknown / malformed format'}
                        </code>
                      </div>
                      <div>
                        <span className="block text-[var(--fa-muted)]">
                          {lang === 'ar'
                            ? 'معرّف المستودع الخاص الجديد (المتوقع)'
                            : 'Expected Private Store ID'}
                        </span>
                        <code dir="ltr" className="font-mono font-semibold text-[var(--fa-primary)]">
                          store_{tokenMeta.expectedStoreId}
                        </code>
                      </div>
                    </div>
                  )}

                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed pt-1">
                    <li>
                      {lang === 'ar'
                        ? 'افتح لوحة Vercel -> Storage -> اختر مخزن الموقع الجديد (0dfgfyjcgjaoto6c) -> Settings.'
                        : 'Open Vercel Dashboard -> Storage -> select your private store (0dfgfyjcgjaoto6c) -> Settings.'}
                    </li>
                    <li>
                      {lang === 'ar'
                        ? 'أنشئ أو انسخ قيمة BLOB_READ_WRITE_TOKEN الكاملة التي تبدأ بـ vercel_blob_rw_0dfGFyjcGjaoto6c_...'
                        : 'Copy or generate the full BLOB_READ_WRITE_TOKEN starting with vercel_blob_rw_0dfGFyjcGjaoto6c_...'}
                    </li>
                    <li>
                      {lang === 'ar'
                        ? 'من واجهة AI Studio: Settings -> Secrets استبدل قيمة BLOB_READ_WRITE_TOKEN واحفظ ثم أعد تشغيل المعاينة، وحدث نفس القيمة أيضاً في Vercel Environment Variables.'
                        : 'In AI Studio Settings -> Secrets, replace BLOB_READ_WRITE_TOKEN, save, restart preview, and update the same variable in Vercel Environment Variables.'}
                    </li>
                  </ol>
                </>
              ) : unconfiguredReason === 'api_unavailable' ? (
                <>
                  <h2 className="font-display text-lg font-semibold">
                    {lang === 'ar'
                      ? 'تعذر الوصول إلى مسار الخادم الخاص بالمستودع'
                      : 'Storage API endpoint is unreachable'}
                  </h2>
                  <p className="text-xs text-[var(--fa-muted)] leading-relaxed">
                    {lang === 'ar'
                      ? 'أُرجعت استجابة غير صالحة من ‎/api/blob/list‎. تأكد من نشر آخر نسخة تحتوي على ملفات ‎api/blob/*‎ إلى Vercel ثم أعد تحميل الصفحة واضغط تحديث المستودع.'
                      : 'The request to /api/blob/list did not return JSON. Ensure the latest deployment containing api/blob/* serverless routes is published on Vercel, then refresh.'}
                  </p>
                </>
              ) : (
                <>
                  <h2 className="font-display text-lg font-semibold">{copy.missingTokenTitle}</h2>
                  <p className="text-xs text-[var(--fa-muted)] leading-relaxed">{copy.missingTokenBody}</p>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed pt-1">
                    {copy.missingSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {configured && (
        <>
          {/* Summary Stats + Folder + Search Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 flex items-center gap-3">
              <HardDrive size={18} className="text-[var(--fa-primary)] shrink-0" />
              <div>
                <span className="block text-[var(--fa-muted)]">
                  {lang === 'ar' ? 'عدد الملفات' : 'Total Stored Files'}
                </span>
                <strong className="font-display text-xl tabular-nums">{items.length}</strong>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 flex items-center gap-3">
              <Package size={18} className="text-[var(--fa-accent)] shrink-0" />
              <div>
                <span className="block text-[var(--fa-muted)]">
                  {lang === 'ar' ? 'إجمالي المساحة' : 'Total Storage Size'}
                </span>
                <strong dir="ltr" className="font-display text-xl tabular-nums">
                  {formatBytes(totalSize)}
                </strong>
              </div>
            </div>
            <label className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-3.5 flex flex-col justify-center gap-1">
              <span className="font-semibold">{copy.folderLabel}</span>
              <input
                dir="ltr"
                type="text"
                value={uploadFolder}
                onChange={(e) => setUploadFolder(e.target.value)}
                placeholder="WIRD"
                className="min-h-[34px] rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-2.5 font-mono text-xs"
              />
            </label>
          </div>

          {uploadProgress !== null && (
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-4 space-y-2 text-xs">
              <div className="flex justify-between font-semibold">
                <span>{copy.uploading}</span>
                <span dir="ltr" className="tabular-nums">
                  {uploadProgress}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--fa-bg-alt)] overflow-hidden">
                <div
                  className="h-full bg-[var(--fa-primary)] transition-all duration-150"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Filter & Search Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-3.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="min-h-[40px] flex-1 min-w-[210px] rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs"
            />
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'package', 'image', 'video', 'archive'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                    kindFilter === k
                      ? 'bg-[var(--fa-primary)] text-[var(--fa-on-primary)]'
                      : 'bg-[var(--fa-bg)] text-[var(--fa-text)]'
                  }`}
                >
                  {copy.filters[k]}
                </button>
              ))}
            </div>
          </div>

          {/* Batch Selection Bar */}
          {filteredItems.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPaths(new Set(filteredItems.map((i) => i.pathname)))}
                  className="font-semibold text-[var(--fa-primary)] hover:underline cursor-pointer"
                >
                  {copy.selectAll}
                </button>
                {selectedPaths.size > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedPaths(new Set())}
                      className="text-[var(--fa-muted)] hover:underline cursor-pointer"
                    >
                      {copy.clearSelection}
                    </button>
                    <span className="tabular-nums font-semibold">
                      {selectedPaths.size} {copy.selectedCount}
                    </span>
                  </>
                )}
              </div>

              {selectedPaths.size > 0 && (
                <button
                  type="button"
                  disabled={batchImporting}
                  onClick={handleBatchImport}
                  className="inline-flex min-h-[36px] items-center gap-2 rounded-lg bg-[var(--fa-accent)] px-4 text-xs font-semibold text-[var(--fa-on-accent)] cursor-pointer"
                >
                  <FolderPlus size={14} />
                  <span>{batchImporting ? copy.batchImporting : copy.batchImportBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* File List */}
          {loading ? (
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-8 text-center text-xs text-[var(--fa-muted)]">
              <RefreshCw size={18} className="mx-auto mb-2 animate-spin" />
              <span>{copy.refreshBtn}...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-xl border border-[var(--fa-border)] bg-[var(--fa-surface)] p-8 text-center text-sm text-[var(--fa-muted)]">
              {copy.emptyStore}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const selected = selectedPaths.has(item.pathname);
                const copyTarget = item.downloadUrl || item.url;
                const isCopied = copiedUrl === copyTarget;
                return (
                  <div
                    key={item.pathname}
                    className={`rounded-xl border p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      selected
                        ? 'border-[var(--fa-primary)] bg-[var(--fa-bg-alt)]/40'
                        : 'border-[var(--fa-border)] bg-[var(--fa-surface)]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSelect(item.pathname)}
                        aria-label={item.fileName}
                        className="mt-1 h-4 w-4 cursor-pointer accent-[var(--fa-primary)]"
                      />
                      {item.kind === 'image' ? (
                        <img
                          src={item.url}
                          alt={item.fileName}
                          referrerPolicy="no-referrer"
                          className="h-11 w-11 rounded-lg object-cover border border-[var(--fa-border)] shrink-0"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] flex items-center justify-center shrink-0">
                          {renderKindIcon(item.kind)}
                        </div>
                      )}

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong dir="ltr" className="font-mono text-xs sm:text-sm font-semibold truncate">
                            {item.fileName}
                          </strong>
                          <span className="text-[11px] font-semibold uppercase text-[var(--fa-accent)]">
                            {item.extension || item.kind}
                          </span>
                          {item.access === 'private' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--fa-muted)]">
                              <Lock size={10} aria-hidden="true" />
                              <span>Private</span>
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--fa-muted)]">
                          <span dir="ltr" className="font-mono truncate max-w-[260px]">
                            {item.pathname}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="tabular-nums">
                            {formatBytes(item.size)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="tabular-nums">
                            {new Date(item.uploadedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onCreateAppDraft(buildDraftFromBlobItem(item))}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--fa-primary)] px-3 text-xs font-semibold text-[var(--fa-on-primary)] cursor-pointer"
                      >
                        <FolderPlus size={13} />
                        <span>{copy.createAppBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyUrl(copyTarget)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs font-semibold hover:border-[var(--fa-accent)] cursor-pointer"
                      >
                        {isCopied ? <Check size={13} /> : <Copy size={13} />}
                        <span>{isCopied ? copy.copiedUrl : copy.copyUrlBtn}</span>
                      </button>

                      {confirmDeletePath === item.pathname ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingPath === item.pathname}
                            onClick={() => void handleDeleteItem(item)}
                            className="inline-flex min-h-[36px] items-center rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                          >
                            {deletingPath === item.pathname
                              ? lang === 'ar'
                                ? '...'
                                : '...'
                              : lang === 'ar'
                              ? 'تأكيد الحذف'
                              : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePath(null)}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--fa-border)] px-2.5 text-xs font-semibold cursor-pointer"
                          >
                            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePath(item.pathname)}
                          aria-label={`${copy.deleteFileBtn} ${item.fileName}`}
                          className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-[var(--fa-border)] text-red-500 hover:border-red-400 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
