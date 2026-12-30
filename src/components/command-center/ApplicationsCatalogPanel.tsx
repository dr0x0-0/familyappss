import React, { useMemo, useState } from 'react';
import {
  AppWindow,
  BookOpen,
  CloudUpload,
  Download,
  Megaphone,
  Plus,
  Search,
} from 'lucide-react';
import type {
  AppCategory,
  ApplicationItem,
  AppPlatform,
  AppPreviewMode,
  AppStatus,
  Language,
} from '../../types/ecosystem';
import type { CommandTabId } from '../../types/commandCenter';
import type { ApplicationDraftInput } from '../../utils/ownerPortal';
import type { DownloadEventDoc } from '../../services/analyticsService';
import type { getOwnerCopy } from '../../data/ownerTranslations';
import type { COPY } from '../../data/translations';
import { MediaGalleryEditor } from './MediaGalleryEditor';

interface ApplicationsCatalogPanelProps {
  lang: Language;
  cloudApplications: ApplicationItem[];
  downloadEvents: DownloadEventDoc[];
  promotionsCount: number;
  copy: ReturnType<typeof getOwnerCopy>['console'];
  siteCopy: (typeof COPY)[Language];
  editingApp: ApplicationDraftInput | null;
  setEditingApp: React.Dispatch<React.SetStateAction<ApplicationDraftInput | null>>;
  savingApp: boolean;
  appFormError: string | null;
  setAppFormError: React.Dispatch<React.SetStateAction<string | null>>;
  confirmDeleteAppId: string | null;
  setConfirmDeleteAppId: React.Dispatch<React.SetStateAction<string | null>>;
  deletingAppId: string | null;
  syncingCatalog: boolean;
  createEmptyAppDraft: () => ApplicationDraftInput;
  onSelectTab: (tab: CommandTabId) => void;
  onViewPublicSite: () => void;
  onSyncStarterCatalog: () => Promise<void>;
  onSaveApplication: (e: React.FormEvent) => Promise<void>;
  onDeleteApp: (app: ApplicationItem) => Promise<void>;
  onOpenDownloadBlobPicker: () => Promise<void>;
}

export const ApplicationsCatalogPanel: React.FC<ApplicationsCatalogPanelProps> = ({
  lang,
  cloudApplications,
  downloadEvents,
  promotionsCount,
  copy,
  siteCopy,
  editingApp,
  setEditingApp,
  savingApp,
  appFormError,
  setAppFormError,
  confirmDeleteAppId,
  setConfirmDeleteAppId,
  deletingAppId,
  syncingCatalog,
  createEmptyAppDraft,
  onSelectTab,
  onViewPublicSite,
  onSyncStarterCatalog,
  onSaveApplication,
  onDeleteApp,
  onOpenDownloadBlobPicker,
}) => {
  const isAr = lang === 'ar';
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AppStatus>('all');

  const downloadsBySlug = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of downloadEvents) {
      counts.set(ev.appSlug, (counts.get(ev.appSlug) ?? 0) + 1);
    }
    return counts;
  }, [downloadEvents]);

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cloudApplications.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.name.en.toLowerCase().includes(q) ||
        app.name.ar.toLowerCase().includes(q) ||
        app.slug.toLowerCase().includes(q) ||
        app.tagline.en.toLowerCase().includes(q) ||
        app.tagline.ar.toLowerCase().includes(q)
      );
    });
  }, [cloudApplications, searchQuery, statusFilter]);

  return (
    <div data-testid="applications-catalog-panel" className="space-y-6">
      {/* Sub-navigation strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cmd-border)] pb-3 text-xs">
        <button
          type="button"
          onClick={() => onSelectTab('catalog')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cmd-primary)] px-3.5 py-2 font-semibold text-[var(--cmd-on-primary)] cursor-pointer"
        >
          <AppWindow size={14} />
          <span>{isAr ? 'دليل التطبيقات' : 'Applications Directory'}</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('cms')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 py-2 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
        >
          <BookOpen size={14} />
          <span>{isAr ? 'المقالات والتقييمات (CMS)' : 'Articles & Reviews (CMS)'}</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('promotions')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3.5 py-2 font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
        >
          <Megaphone size={14} />
          <span>
            {isAr
              ? `الإعلانات والتحديثات (${promotionsCount})`
              : `Ads & Updates (${promotionsCount})`}
          </span>
        </button>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-semibold">
            {copy.catalog.heading}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)]">
            {copy.catalog.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncingCatalog}
            onClick={() => void onSyncStarterCatalog()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3.5 text-xs font-semibold hover:border-[var(--cmd-accent)] cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <CloudUpload size={14} />
            <span>
              {syncingCatalog
                ? isAr
                  ? 'جارٍ الاستيراد...'
                  : 'Syncing...'
                : copy.catalog.syncStarterBtn}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAppFormError(null);
              setEditingApp(createEmptyAppDraft());
            }}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer whitespace-nowrap"
          >
            <Plus size={14} />
            <span>{copy.catalog.addNewBtn}</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      {cloudApplications.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-3.5 text-xs">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={14}
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 text-[var(--cmd-muted)]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isAr ? 'ابحث باسم التطبيق أو المعرّف (slug)...' : 'Search apps by name or slug...'
              }
              className="min-h-[36px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] ps-8 pe-3"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'published', 'in_development', 'planned'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[34px] rounded-lg px-3 font-semibold cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[var(--cmd-primary)] text-[var(--cmd-on-primary)]'
                    : 'bg-[var(--cmd-bg)] text-[var(--cmd-text)]'
                }`}
              >
                {status === 'all'
                  ? isAr
                    ? `الكل (${cloudApplications.length})`
                    : `All (${cloudApplications.length})`
                  : siteCopy.catalog.statusLabels[status]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit Application Form */}
      {editingApp && (
        <form
          onSubmit={onSaveApplication}
          className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold">
            {cloudApplications.some((a) => a.id === editingApp.id)
              ? copy.catalog.editingTitle
              : copy.catalog.creatingTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.id}</span>
              <input
                dir="ltr"
                type="text"
                value={editingApp.id}
                onChange={(e) => setEditingApp({ ...editingApp, id: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.slug}</span>
              <input
                dir="ltr"
                type="text"
                value={editingApp.slug}
                onChange={(e) => setEditingApp({ ...editingApp, slug: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.nameEn}</span>
              <input
                dir="ltr"
                type="text"
                value={editingApp.nameEn}
                onChange={(e) => setEditingApp({ ...editingApp, nameEn: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.nameAr}</span>
              <input
                dir="rtl"
                type="text"
                value={editingApp.nameAr}
                onChange={(e) => setEditingApp({ ...editingApp, nameAr: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.taglineEn}</span>
              <input
                dir="ltr"
                type="text"
                value={editingApp.taglineEn}
                onChange={(e) => setEditingApp({ ...editingApp, taglineEn: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.taglineAr}</span>
              <input
                dir="rtl"
                type="text"
                value={editingApp.taglineAr}
                onChange={(e) => setEditingApp({ ...editingApp, taglineAr: e.target.value })}
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.descriptionEn}</span>
              <textarea
                dir="ltr"
                rows={2}
                value={editingApp.descriptionEn}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, descriptionEn: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.descriptionAr}</span>
              <textarea
                dir="rtl"
                rows={2}
                value={editingApp.descriptionAr}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, descriptionAr: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.category}</span>
              <select
                value={editingApp.category}
                onChange={(e) =>
                  setEditingApp({
                    ...editingApp,
                    category: e.target.value as AppCategory,
                  })
                }
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              >
                {(
                  [
                    'productivity',
                    'utility',
                    'creative',
                    'education',
                    'entertainment',
                    'lifestyle',
                  ] as AppCategory[]
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {siteCopy.catalog.categoryLabels[cat]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.status}</span>
              <select
                value={editingApp.status}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, status: e.target.value as AppStatus })
                }
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              >
                <option value="published">{siteCopy.catalog.statusLabels.published}</option>
                <option value="in_development">
                  {siteCopy.catalog.statusLabels.in_development}
                </option>
                <option value="planned">{siteCopy.catalog.statusLabels.planned}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.previewMode}</span>
              <select
                value={editingApp.previewMode}
                onChange={(e) =>
                  setEditingApp({
                    ...editingApp,
                    previewMode: e.target.value as AppPreviewMode,
                  })
                }
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3"
              >
                {(
                  ['notes', 'solar', 'grid', 'orbit', 'tiles', 'acoustic'] as AppPreviewMode[]
                ).map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{copy.catalog.fields.downloadUrl}</span>
                <button
                  type="button"
                  onClick={() => void onOpenDownloadBlobPicker()}
                  className="text-[11px] font-semibold text-[var(--cmd-primary)] hover:underline cursor-pointer"
                >
                  {copy.catalog.pickFromBlob}
                </button>
              </div>
              <input
                dir="ltr"
                type="text"
                inputMode="url"
                value={editingApp.downloadUrl}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, downloadUrl: e.target.value })
                }
                placeholder="https://... or /api/blob/file?pathname=..."
                className="min-h-[38px] w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-3 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.featuresEn}</span>
              <textarea
                dir="ltr"
                rows={2}
                value={editingApp.featuresEn.join('\n')}
                onChange={(e) =>
                  setEditingApp({
                    ...editingApp,
                    featuresEn: e.target.value.split('\n').filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{copy.catalog.fields.featuresAr}</span>
              <textarea
                dir="rtl"
                rows={2}
                value={editingApp.featuresAr.join('\n')}
                onChange={(e) =>
                  setEditingApp({
                    ...editingApp,
                    featuresAr: e.target.value.split('\n').filter(Boolean),
                  })
                }
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">
                {isAr ? 'منشور وتفاصيل التطبيق (عربي)' : 'App Post & Update Story (Arabic)'}
              </span>
              <textarea
                dir="rtl"
                rows={4}
                value={editingApp.postContentAr || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, postContentAr: e.target.value })
                }
                placeholder={
                  isAr
                    ? 'اكتب منشوراً أو قصة الإصدار لعرضها داخل صفحة التطبيق...'
                    : 'Write an Arabic story or update post for this app...'
                }
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">
                {isAr ? 'منشور وتفاصيل التطبيق (إنجليزي)' : 'App Post & Update Story (English)'}
              </span>
              <textarea
                dir="ltr"
                rows={4}
                value={editingApp.postContentEn || ''}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, postContentEn: e.target.value })
                }
                placeholder="Write release stories, walkthrough notes, or highlights shown on the app page..."
                className="w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-2.5"
              />
            </label>
          </div>

          <MediaGalleryEditor
            lang={lang}
            coverImageUrl={editingApp.imageUrl}
            onChangeCoverImageUrl={(url) =>
              setEditingApp({ ...editingApp, imageUrl: url })
            }
            images={editingApp.mediaImages || []}
            onChangeImages={(mediaImages) =>
              setEditingApp({ ...editingApp, mediaImages })
            }
            videos={editingApp.mediaVideos || []}
            onChangeVideos={(mediaVideos) =>
              setEditingApp({ ...editingApp, mediaVideos })
            }
            folderHint={`apps/${editingApp.slug || 'app'}`}
          />

          <div className="flex flex-wrap items-center gap-6 text-xs pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editingApp.featured}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, featured: e.target.checked })
                }
              />
              <span>{copy.catalog.fields.featured}</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editingApp.isSampleEntry}
                onChange={(e) =>
                  setEditingApp({ ...editingApp, isSampleEntry: e.target.checked })
                }
              />
              <span>{copy.catalog.fields.isSampleEntry}</span>
            </label>
          </div>

          {appFormError && (
            <p role="alert" className="text-xs font-medium text-red-500">
              {appFormError}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={savingApp}
              className="min-h-[38px] rounded-lg bg-[var(--cmd-primary)] px-5 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
            >
              {savingApp
                ? isAr
                  ? 'جارٍ الحفظ...'
                  : 'Saving...'
                : copy.catalog.saveAppBtn}
            </button>
            <button
              type="button"
              onClick={() => setEditingApp(null)}
              className="min-h-[38px] rounded-lg border border-[var(--cmd-border)] px-4 text-xs font-semibold cursor-pointer"
            >
              {copy.catalog.cancelBtn}
            </button>
          </div>
        </form>
      )}

      {/* Empty Cloud Catalog Actionable Card vs Filtered Grid */}
      {cloudApplications.length === 0 ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-accent)] bg-[var(--cmd-surface)] p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold">
            {isAr
              ? 'التطبيقات السحابية غير مستوردة بعد'
              : 'Cloud Application Catalog Is Empty'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--cmd-muted)] max-w-2xl leading-relaxed">
            {copy.catalog.emptyCloud}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={syncingCatalog}
              onClick={() => void onSyncStarterCatalog()}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--cmd-primary)] px-4 text-xs font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-50"
            >
              <CloudUpload size={14} />
              <span>
                {syncingCatalog
                  ? isAr
                    ? 'جارٍ استيراد الدليل...'
                    : 'Importing Catalog...'
                  : copy.catalog.syncStarterBtn}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAppFormError(null);
                setEditingApp(createEmptyAppDraft());
              }}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-4 text-xs font-semibold cursor-pointer"
            >
              <Plus size={14} />
              <span>{copy.catalog.addNewBtn}</span>
            </button>
          </div>
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-8 text-center text-xs text-[var(--cmd-muted)]">
          {isAr
            ? 'لا توجد تطبيقات مطابقة لبحثك أو الفلتر المحدد.'
            : 'No applications match your current search or filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredApps.map((app) => {
            const dlCount = downloadsBySlug.get(app.slug) ?? 0;
            return (
              <div
                key={app.id}
                className="rounded-[var(--cmd-radius)] border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--cmd-muted)]">
                    <div className="flex items-center gap-2">
                      <span>{siteCopy.catalog.categoryLabels[app.category]}</span>
                      <span>·</span>
                      <span className="font-semibold text-[var(--cmd-accent)]">
                        {siteCopy.catalog.statusLabels[app.status]}
                      </span>
                      {app.featured && (
                        <>
                          <span>·</span>
                          <span>{isAr ? 'مميز' : 'Featured'}</span>
                        </>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
                      <Download size={11} className="text-[var(--cmd-primary)]" />
                      {dlCount}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold">{app.name[lang]}</h3>
                  <p className="text-xs text-[var(--cmd-muted)]">{app.tagline[lang]}</p>
                  {((app.mediaImages?.length || 0) > 0 ||
                    (app.mediaVideos?.length || 0) > 0 ||
                    Boolean(app.postContent?.[lang])) && (
                    <p className="text-[11px] text-[var(--cmd-accent)] pt-0.5">
                      {isAr
                        ? `الوسائط: ${app.mediaImages?.length || 0} صور · ${
                            app.mediaVideos?.length || 0
                          } فيديو`
                        : `Media: ${app.mediaImages?.length || 0} photos · ${
                            app.mediaVideos?.length || 0
                          } videos`}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--cmd-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => onSelectTab('cms')}
                    className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold cursor-pointer hover:border-[var(--cmd-accent)]"
                  >
                    {isAr ? 'المنشورات' : 'Posts'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.location.hash = `#/theater/${encodeURIComponent(app.slug)}`;
                      onViewPublicSite();
                    }}
                    className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold text-[var(--cmd-accent)] cursor-pointer hover:border-[var(--cmd-accent)]"
                  >
                    {siteCopy.universe.inspector.launchTheaterBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAppFormError(null);
                      setEditingApp({
                        id: app.id,
                        slug: app.slug,
                        nameEn: app.name.en,
                        nameAr: app.name.ar,
                        taglineEn: app.tagline.en,
                        taglineAr: app.tagline.ar,
                        descriptionEn: app.description.en,
                        descriptionAr: app.description.ar,
                        category: app.category,
                        status: app.status,
                        platforms: app.platforms as AppPlatform[],
                        featuresEn: app.features.en,
                        featuresAr: app.features.ar,
                        previewMode: app.previewMode,
                        imageUrl: app.imageUrl || '',
                        downloadUrl: app.downloadUrl || '',
                        isSampleEntry: app.isSampleEntry,
                        featured: Boolean(app.featured),
                        accentTone: app.accentTone,
                        mediaImages: app.mediaImages || [],
                        mediaVideos: app.mediaVideos || [],
                        postContentEn: app.postContent?.en || '',
                        postContentAr: app.postContent?.ar || '',
                      });
                    }}
                    className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold cursor-pointer hover:border-[var(--cmd-accent)]"
                  >
                    {copy.catalog.editBtn}
                  </button>
                  {confirmDeleteAppId === app.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingAppId === app.id}
                        onClick={() => void onDeleteApp(app)}
                        className="min-h-[34px] rounded-lg bg-red-600 px-3 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                      >
                        {deletingAppId === app.id
                          ? isAr
                            ? 'جارٍ الحذف...'
                            : 'Deleting...'
                          : isAr
                          ? 'تأكيد الحذف'
                          : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAppId(null)}
                        className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-2.5 text-xs font-semibold cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAppId(app.id)}
                      className="min-h-[34px] rounded-lg border border-[var(--cmd-border)] px-3 text-xs font-semibold text-red-500 cursor-pointer"
                    >
                      {copy.catalog.deleteBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
