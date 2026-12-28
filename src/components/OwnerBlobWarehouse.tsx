import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileArchive,
  FileCode2,
  FolderPlus,
  HardDrive,
  Image as ImageIcon,
  KeyRound,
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
  type BlobItemKind,
  type BlobWarehouseItem,
} from '../server/blobHelpers';
import type { ApplicationDraftInput } from '../utils/ownerPortal';
import {
  deleteBlobWarehouseItem,
  listBlobWarehouse,
  uploadFileToBlobWarehouse,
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
  const [unconfiguredReason, setUnconfiguredReason] = useState<'missing_token' | 'api_unavailable'>('missing_token');
  const [items, setItems] = useState<BlobWarehouseItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | BlobItemKind>('all');
  const [uploadFolder, setUploadFolder] = useState('apps');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [selectedUrls, setSelectedUrls] = useState<Set<string>>(new Set());
  const [batchImporting, setBatchImporting] = useState(false);

  const loadWarehouse = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await listBlobWarehouse({ limit: 150 });
      setConfigured(data.configured);
      setUnconfiguredReason(data.reason || 'missing_token');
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
      const uploaded = await uploadFileToBlobWarehouse(file, uploadFolder, (pct) => {
        setUploadProgress(pct);
      });
      setItems((prev) => [uploaded, ...prev.filter((p) => p.url !== uploaded.url)]);
      onToast(
        lang === 'ar'
          ? `تم رفع ${uploaded.fileName} إلى مستودع Blob`
          : `Uploaded ${uploaded.fileName} to Blob storage`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setUploadProgress(null);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      window.setTimeout(() => setCopiedUrl(null), 1800);
    } catch {
      // Ignore restricted clipboard
    }
  };

  const handleDeleteItem = async (url: string, fileName: string) => {
    setErrorMsg(null);
    try {
      await deleteBlobWarehouseItem(url);
      setItems((prev) => prev.filter((item) => item.url !== url));
      setSelectedUrls((prev) => {
        const next = new Set(prev);
        next.delete(url);
        return next;
      });
      onToast(lang === 'ar' ? `تم حذف ${fileName}` : `Deleted ${fileName}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    }
  };

  const toggleSelect = (url: string) => {
    setSelectedUrls((prev) => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url);
      else next.add(url);
      return next;
    });
  };

  const handleBatchImport = async () => {
    const chosen = items.filter((item) => selectedUrls.has(item.url));
    if (chosen.length === 0) return;
    setBatchImporting(true);
    setErrorMsg(null);
    try {
      for (const blobItem of chosen) {
        const draft = buildDraftFromBlobItem(blobItem);
        await saveApplicationRecord(draft, ownerUid);
      }
      await onAfterBatchImport();
      setSelectedUrls(new Set());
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

      {/* Setup guide when BLOB_READ_WRITE_TOKEN is not yet added to AI Studio Secrets */}
      {!loading && !configured && (
        <div
          data-testid="blob-missing-token-guide"
          className="rounded-xl border border-[var(--fa-accent)] bg-[var(--fa-surface)] p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <KeyRound size={20} className="text-[var(--fa-accent)] shrink-0 mt-0.5" />
            <div className="space-y-2">
              {unconfiguredReason === 'api_unavailable' ? (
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
                placeholder="apps"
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
                  onClick={() => setSelectedUrls(new Set(filteredItems.map((i) => i.url)))}
                  className="font-semibold text-[var(--fa-primary)] hover:underline cursor-pointer"
                >
                  {copy.selectAll}
                </button>
                {selectedUrls.size > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedUrls(new Set())}
                      className="text-[var(--fa-muted)] hover:underline cursor-pointer"
                    >
                      {copy.clearSelection}
                    </button>
                    <span className="tabular-nums font-semibold">
                      {selectedUrls.size} {copy.selectedCount}
                    </span>
                  </>
                )}
              </div>

              {selectedUrls.size > 0 && (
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
                const selected = selectedUrls.has(item.url);
                const isCopied = copiedUrl === item.url;
                return (
                  <div
                    key={item.url}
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
                        onChange={() => toggleSelect(item.url)}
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
                        onClick={() => handleCopyUrl(item.downloadUrl || item.url)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--fa-border)] bg-[var(--fa-bg)] px-3 text-xs font-semibold hover:border-[var(--fa-accent)] cursor-pointer"
                      >
                        {isCopied ? <Check size={13} /> : <Copy size={13} />}
                        <span>{isCopied ? copy.copiedUrl : copy.copyUrlBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.url, item.fileName)}
                        aria-label={`${copy.deleteFileBtn} ${item.fileName}`}
                        className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-lg border border-[var(--fa-border)] text-red-500 hover:border-red-400 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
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
