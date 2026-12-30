import React, { useState } from 'react';
import { Award, BookOpen, Film, Image as ImageIcon, Plus, Star, Trash2 } from 'lucide-react';
import type { ApplicationItem, Language } from '../types/ecosystem';
import type { AppReviewItem, SiteArticleItem } from '../types/cms';
import { deleteAppReviewRecord, deleteSiteArticleRecord, saveAppReview, saveSiteArticle } from '../services/cmsService';
import { formatCloudError } from '../services/firestoreService';
import { MediaGalleryEditor } from './command-center/MediaGalleryEditor';

interface ExecutiveCmsProps {
  lang: Language;
  reviews: AppReviewItem[];
  articles: SiteArticleItem[];
  applications?: ApplicationItem[];
  onReloadCms: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const ExecutiveCms: React.FC<ExecutiveCmsProps> = ({
  lang,
  reviews,
  articles,
  applications = [],
  onReloadCms,
  onToast,
}) => {
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<'reviews' | 'articles'>('articles');

  const [editingReview, setEditingReview] = useState<AppReviewItem | null>(null);
  const [editingArticle, setEditingArticle] = useState<SiteArticleItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteReviewId, setConfirmDeleteReviewId] = useState<string | null>(null);
  const [confirmDeleteArticleId, setConfirmDeleteArticleId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;
    if (!editingReview.authorName.trim() || !editingReview.appId.trim()) {
      const msg = isAr
        ? 'يرجى إدخال اسم المقيّم واختيار التطبيق.'
        : 'Please enter an author name and target application.';
      setFormError(msg);
      onToast(msg);
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await saveAppReview(editingReview);
      await onReloadCms();
      setEditingReview(null);
      onToast(isAr ? 'تم حفظ التقييم بنجاح' : 'Review saved successfully');
    } catch (err) {
      const msg = formatCloudError(err, isAr);
      setFormError(msg);
      onToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    if (!editingArticle.titleAr.trim() || !editingArticle.titleEn.trim()) {
      const msg = isAr
        ? 'يرجى إدخال عنوان المنشور بالعربية والإنجليزية.'
        : 'Please enter both Arabic and English titles for the post.';
      setFormError(msg);
      onToast(msg);
      return;
    }
    const cleanSlug = editingArticle.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!/^[a-z0-9-]{1,64}$/.test(cleanSlug)) {
      const msg = isAr
        ? 'الرابط المختصر (Slug) يجب أن يحتوي على حروف إنجليزية صغيرة وأرقام وشرطات فقط.'
        : 'URL Slug must contain only lowercase letters, numbers, and hyphens.';
      setFormError(msg);
      onToast(msg);
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await saveSiteArticle({ ...editingArticle, slug: cleanSlug });
      await onReloadCms();
      setEditingArticle(null);
      onToast(isAr ? 'تم حفظ المنشور بنجاح' : 'Post saved successfully');
    } catch (err) {
      const msg = formatCloudError(err, isAr);
      setFormError(msg);
      onToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteAppReviewRecord(id);
      setConfirmDeleteReviewId(null);
      await onReloadCms();
      onToast(isAr ? 'تم حذف التقييم' : 'Review deleted');
    } catch (err) {
      onToast(formatCloudError(err, isAr));
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteSiteArticleRecord(id);
      setConfirmDeleteArticleId(null);
      await onReloadCms();
      onToast(isAr ? 'تم حذف المنشور' : 'Post deleted');
    } catch (err) {
      onToast(formatCloudError(err, isAr));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div data-testid="executive-cms" className="space-y-6">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--cmd-border,var(--fa-border))] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('articles')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'articles'
              ? 'bg-[var(--cmd-primary,var(--fa-primary))] text-[var(--cmd-on-primary,var(--fa-on-primary))]'
              : 'border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-surface,var(--fa-surface))] text-[var(--cmd-text,var(--fa-text))]'
          }`}
        >
          <BookOpen size={14} />
          <span>{isAr ? 'منشورات التطبيقات والأخبار' : 'App Posts & Articles'} ({articles.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
            activeTab === 'reviews'
              ? 'bg-[var(--cmd-primary,var(--fa-primary))] text-[var(--cmd-on-primary,var(--fa-on-primary))]'
              : 'border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-surface,var(--fa-surface))] text-[var(--cmd-text,var(--fa-text))]'
          }`}
        >
          <Award size={14} />
          <span>{isAr ? 'تقييمات التطبيقات' : 'App Reviews'} ({reviews.length})</span>
        </button>
      </div>

      {/* REVIEWS SECTION */}
      {activeTab === 'reviews' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">
              {isAr ? 'إدارة تقييمات المستخدمين' : 'Manage App Reviews'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setEditingReview({
                  id: `rev-${Date.now().toString(36)}`,
                  appId: applications[0]?.id || 'wird',
                  authorName: 'Mohammed Elsir',
                  rating: 5,
                  commentEn: 'Calm visual cadence crafted for daily spiritual focus.',
                  commentAr: 'تناسق بصري هادئ مصمم لصفاء الأذكار اليومية.',
                  createdAtMs: Date.now(),
                });
              }}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[var(--cmd-primary,var(--fa-primary))] px-4 text-xs font-semibold text-[var(--cmd-on-primary,var(--fa-on-primary))] cursor-pointer"
            >
              <Plus size={14} />
              <span>{isAr ? 'إضافة تقييم جديد' : 'Add Review'}</span>
            </button>
          </div>

          {editingReview && (
            <form onSubmit={handleSaveReview} className="rounded-xl border border-[var(--cmd-border-strong,var(--fa-border-strong))] bg-[var(--cmd-surface,var(--fa-surface))] p-5 space-y-4 text-xs">
              <h3 className="font-semibold">{isAr ? 'تحرير التقييم' : 'Edit Review'}</h3>
              {formError && (
                <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-red-500 font-medium">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span>{isAr ? 'التطبيق المستهدف' : 'Target App'}</span>
                  {applications.length > 0 ? (
                    <select
                      value={editingReview.appId}
                      onChange={(e) => setEditingReview({ ...editingReview, appId: e.target.value })}
                      className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2"
                    >
                      {applications.map((a) => (
                        <option key={a.id} value={a.id}>
                          {isAr ? a.name.ar : a.name.en} ({a.id})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={editingReview.appId}
                      onChange={(e) => setEditingReview({ ...editingReview, appId: e.target.value })}
                      className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2 font-mono"
                    />
                  )}
                </label>
                <label className="space-y-1">
                  <span>{isAr ? 'اسم المقيم' : 'Author Name'}</span>
                  <input
                    type="text"
                    maxLength={50}
                    value={editingReview.authorName}
                    onChange={(e) => setEditingReview({ ...editingReview, authorName: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span>{isAr ? 'التقييم (1-5 نجوم)' : 'Rating (1-5)'}</span>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={editingReview.rating}
                    onChange={(e) => setEditingReview({ ...editingReview, rating: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2 font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span>{isAr ? 'التعليق (إنجليزي)' : 'Comment (English)'}</span>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={editingReview.commentEn}
                    onChange={(e) => setEditingReview({ ...editingReview, commentEn: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] p-2.5"
                  />
                </label>
                <label className="space-y-1">
                  <span>{isAr ? 'التعليق (عربي)' : 'Comment (Arabic)'}</span>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={editingReview.commentAr}
                    onChange={(e) => setEditingReview({ ...editingReview, commentAr: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] p-2.5"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="rounded-xl bg-[var(--cmd-primary,var(--fa-primary))] px-4 py-2 font-semibold text-[var(--cmd-on-primary,var(--fa-on-primary))] cursor-pointer">
                  {isAr ? 'حفظ التقييم' : 'Save Review'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setEditingReview(null);
                  }}
                  className="rounded-xl border border-[var(--cmd-border,var(--fa-border))] px-4 py-2 cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="rounded-xl border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-surface,var(--fa-surface))] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="font-semibold">{rev.authorName}</strong>
                    <span className="text-[var(--cmd-muted,var(--fa-muted))]">({rev.appId})</span>
                    <div className="flex items-center text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={12} fill="currentColor" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[var(--cmd-muted,var(--fa-muted))]">{isAr ? rev.commentAr : rev.commentEn}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setEditingReview(rev);
                    }}
                    className="rounded-lg border border-[var(--cmd-border,var(--fa-border))] px-3 py-1.5 font-semibold cursor-pointer"
                  >
                    {isAr ? 'تعديل' : 'Edit'}
                  </button>
                  {confirmDeleteReviewId === rev.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === rev.id}
                        onClick={() => void handleDeleteReview(rev.id)}
                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-white font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {isAr ? 'تأكيد' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteReviewId(null)}
                        className="rounded-lg border border-[var(--cmd-border,var(--fa-border))] px-2 py-1.5 cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteReviewId(rev.id)}
                      aria-label={isAr ? 'حذف التقييم' : 'Delete review'}
                      className="rounded-lg border border-red-400/50 px-3 py-1.5 text-red-500 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ARTICLES / APP POSTS SECTION */}
      {activeTab === 'articles' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold">
                {isAr ? 'إدارة منشورات التطبيقات ومقالات المنظومة' : 'Manage App Posts & Ecosystem Articles'}
              </h2>
              <p className="text-xs text-[var(--cmd-muted,var(--fa-muted))]">
                {isAr
                  ? 'انشر تحديثات، شروحات، صور ومعارض فيديو لكل تطبيق أو للمنظومة بالكامل.'
                  : 'Publish updates, guides, photo galleries, and videos for any app or the entire ecosystem.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setEditingArticle({
                  id: `art-${Date.now().toString(36)}`,
                  slug: `post-${Date.now().toString(36)}`,
                  appId: 'ecosystem',
                  titleEn: '',
                  titleAr: '',
                  excerptEn: '',
                  excerptAr: '',
                  contentEn: '',
                  contentAr: '',
                  coverImageUrl: '',
                  mediaImages: [],
                  mediaVideos: [],
                  published: true,
                  publishedAtMs: Date.now(),
                });
              }}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[var(--cmd-primary,var(--fa-primary))] px-4 text-xs font-semibold text-[var(--cmd-on-primary,var(--fa-on-primary))] cursor-pointer"
            >
              <Plus size={14} />
              <span>{isAr ? 'إضافة منشور جديد' : 'New Post'}</span>
            </button>
          </div>

          {editingArticle && (
            <form onSubmit={handleSaveArticle} className="rounded-xl border border-[var(--cmd-border-strong,var(--fa-border-strong))] bg-[var(--cmd-surface,var(--fa-surface))] p-5 space-y-5 text-xs">
              <h3 className="font-semibold text-sm">
                {isAr ? 'تحرير المنشور وإرفاق الصور والفيديوهات' : 'Edit Post & Attach Photos / Videos'}
              </h3>
              {formError && (
                <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-red-500 font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'مرتبط بتطبيق' : 'Linked Application'}</span>
                  <select
                    value={editingArticle.appId || 'ecosystem'}
                    onChange={(e) => setEditingArticle({ ...editingArticle, appId: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2"
                  >
                    <option value="ecosystem">
                      {isAr ? 'عام للمنظومة بالكامل' : 'Ecosystem-wide Post'}
                    </option>
                    {applications.map((a) => (
                      <option key={a.id} value={a.id}>
                        {isAr ? a.name.ar : a.name.en} ({a.slug})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'الرابط المختصر (Slug)' : 'URL Slug'}</span>
                  <input
                    dir="ltr"
                    type="text"
                    maxLength={64}
                    value={editingArticle.slug}
                    onChange={(e) => setEditingArticle({ ...editingArticle, slug: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2 font-mono"
                  />
                </label>

                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={editingArticle.published}
                      onChange={(e) => setEditingArticle({ ...editingArticle, published: e.target.checked })}
                    />
                    <span>{isAr ? 'منشور للزوار مباشرة' : 'Published Live'}</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'العنوان (عربي)' : 'Title (Arabic)'}</span>
                  <input
                    dir="rtl"
                    type="text"
                    maxLength={120}
                    value={editingArticle.titleAr}
                    onChange={(e) => setEditingArticle({ ...editingArticle, titleAr: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'العنوان (إنجليزي)' : 'Title (English)'}</span>
                  <input
                    dir="ltr"
                    type="text"
                    maxLength={120}
                    value={editingArticle.titleEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, titleEn: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] px-3 py-2"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'الملخص القصير (عربي)' : 'Excerpt (Arabic)'}</span>
                  <textarea
                    dir="rtl"
                    rows={2}
                    maxLength={300}
                    value={editingArticle.excerptAr}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptAr: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] p-2.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'الملخص القصير (إنجليزي)' : 'Excerpt (English)'}</span>
                  <textarea
                    dir="ltr"
                    rows={2}
                    maxLength={300}
                    value={editingArticle.excerptEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptEn: e.target.value })}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] p-2.5"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'المحتوى التفصيلي للمنشور (عربي)' : 'Full Post Content (Arabic)'}</span>
                  <textarea
                    dir="rtl"
                    rows={4}
                    maxLength={5000}
                    value={editingArticle.contentAr}
                    onChange={(e) => setEditingArticle({ ...editingArticle, contentAr: e.target.value })}
                    placeholder={isAr ? 'اكتب تفاصيل التحديث أو مميزات الإصدار...' : 'Write full post details in Arabic...'}
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] p-2.5"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isAr ? 'المحتوى التفصيلي للمنشور (إنجليزي)' : 'Full Post Content (English)'}</span>
                  <textarea
                    dir="ltr"
                    rows={4}
                    maxLength={5000}
                    value={editingArticle.contentEn}
                    onChange={(e) => setEditingArticle({ ...editingArticle, contentEn: e.target.value })}
                    placeholder="Write full release notes or article body..."
                    className="w-full rounded-lg border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-bg,var(--fa-bg))] p-2.5"
                  />
                </label>
              </div>

              {/* Cover Photo + Multi-Photo Gallery + Video Showcase */}
              <MediaGalleryEditor
                lang={lang}
                coverImageUrl={editingArticle.coverImageUrl || ''}
                onChangeCoverImageUrl={(url) => setEditingArticle({ ...editingArticle, coverImageUrl: url })}
                images={editingArticle.mediaImages || []}
                onChangeImages={(mediaImages) => setEditingArticle({ ...editingArticle, mediaImages })}
                videos={editingArticle.mediaVideos || []}
                onChangeVideos={(mediaVideos) => setEditingArticle({ ...editingArticle, mediaVideos })}
                folderHint={editingArticle.appId && editingArticle.appId !== 'ecosystem' ? `posts/${editingArticle.appId}` : 'posts'}
              />

              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="rounded-xl bg-[var(--cmd-primary,var(--fa-primary))] px-5 py-2.5 font-semibold text-[var(--cmd-on-primary,var(--fa-on-primary))] cursor-pointer">
                  {isAr ? 'حفظ ونشر المنشور' : 'Save & Publish Post'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setEditingArticle(null);
                  }}
                  className="rounded-xl border border-[var(--cmd-border,var(--fa-border))] px-4 py-2.5 cursor-pointer"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {articles.map((art) => {
              const linkedApp = applications.find((a) => a.id === art.appId || a.slug === art.appId);
              const imgCount = (art.mediaImages?.length || 0) + (art.coverImageUrl ? 1 : 0);
              const vidCount = art.mediaVideos?.length || 0;

              return (
                <div key={art.id} className="rounded-xl border border-[var(--cmd-border,var(--fa-border))] bg-[var(--cmd-surface,var(--fa-surface))] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-start gap-3 min-w-0">
                    {art.coverImageUrl && (
                      <img
                        src={art.coverImageUrl}
                        alt=""
                        className="w-16 h-12 rounded-lg object-cover border border-[var(--cmd-border,var(--fa-border))] shrink-0"
                      />
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-semibold text-sm">{isAr ? art.titleAr || art.titleEn : art.titleEn || art.titleAr}</strong>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${art.published ? 'bg-emerald-500/12 text-emerald-600' : 'bg-amber-500/12 text-amber-600'}`}>
                          {art.published ? (isAr ? 'منشور' : 'Published') : (isAr ? 'مسودة' : 'Draft')}
                        </span>
                        {linkedApp && (
                          <span className="px-2 py-0.5 rounded-md bg-[var(--cmd-bg,var(--fa-bg))] border border-[var(--cmd-border,var(--fa-border))] text-[10px] font-semibold text-[var(--cmd-accent,var(--fa-accent))]">
                            {isAr ? linkedApp.name.ar : linkedApp.name.en}
                          </span>
                        )}
                      </div>
                      <p className="text-[var(--cmd-muted,var(--fa-muted))] line-clamp-2">{isAr ? art.excerptAr || art.contentAr : art.excerptEn || art.contentEn}</p>
                      {(imgCount > 0 || vidCount > 0) && (
                        <div className="flex items-center gap-3 text-[11px] text-[var(--cmd-muted,var(--fa-muted))]">
                          {imgCount > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon size={12} />
                              {imgCount}
                            </span>
                          )}
                          {vidCount > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Film size={12} />
                              {vidCount}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError(null);
                        setEditingArticle({
                          ...art,
                          appId: art.appId || 'ecosystem',
                          coverImageUrl: art.coverImageUrl || '',
                          mediaImages: art.mediaImages || [],
                          mediaVideos: art.mediaVideos || [],
                        });
                      }}
                      className="rounded-lg border border-[var(--cmd-border,var(--fa-border))] px-3 py-1.5 font-semibold cursor-pointer"
                    >
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                    {confirmDeleteArticleId === art.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === art.id}
                          onClick={() => void handleDeleteArticle(art.id)}
                          className="rounded-lg bg-red-600 px-2.5 py-1.5 text-white font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {isAr ? 'تأكيد' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteArticleId(null)}
                          className="rounded-lg border border-[var(--cmd-border,var(--fa-border))] px-2 py-1.5 cursor-pointer"
                        >
                          {isAr ? 'إلغاء' : 'Cancel'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteArticleId(art.id)}
                        aria-label={isAr ? 'حذف المنشور' : 'Delete post'}
                        className="rounded-lg border border-red-400/50 px-3 py-1.5 text-red-500 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
