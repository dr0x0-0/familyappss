import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AppMediaImage, AppMediaVideo, Language } from '../../types/ecosystem';
import {
  listBlobWarehouse,
  uploadFileToBlobWarehouse,
  type BlobWarehouseItem,
} from '../../services/blobService';
import { parseVideoUrl } from '../../utils/mediaParser';

interface MediaGalleryEditorProps {
  lang: Language;
  coverImageUrl: string;
  onChangeCoverImageUrl: (url: string) => void;
  images: AppMediaImage[];
  onChangeImages: (next: AppMediaImage[]) => void;
  videos: AppMediaVideo[];
  onChangeVideos: (next: AppMediaVideo[]) => void;
  folderHint?: string;
}

export const MediaGalleryEditor: React.FC<MediaGalleryEditorProps> = ({
  lang,
  coverImageUrl,
  onChangeCoverImageUrl,
  images,
  onChangeImages,
  videos,
  onChangeVideos,
  folderHint = 'media',
}) => {
  const isAr = lang === 'ar';
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadingTarget, setUploadingTarget] = useState<'cover' | 'photo' | 'video' | null>(null);
  const [uploadPct, setUploadPct] = useState<number>(0);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCapAr, setNewPhotoCapAr] = useState('');
  const [newPhotoCapEn, setNewPhotoCapEn] = useState('');

  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoTitleAr, setNewVideoTitleAr] = useState('');
  const [newVideoTitleEn, setNewVideoTitleEn] = useState('');
  const [newVideoPoster, setNewVideoPoster] = useState('');

  const [pickerTarget, setPickerTarget] = useState<'cover' | 'photo' | 'video' | null>(null);
  const [blobLoading, setBlobLoading] = useState(false);
  const [blobConfigured, setBlobConfigured] = useState(true);
  const [blobItems, setBlobItems] = useState<BlobWarehouseItem[]>([]);

  const handleUploadFile = async (
    file: File | undefined,
    target: 'cover' | 'photo' | 'video'
  ) => {
    if (!file) return;
    setUploadErr(null);
    setUploadingTarget(target);
    setUploadPct(0);
    try {
      const uploaded = await uploadFileToBlobWarehouse(file, folderHint, (pct) => {
        setUploadPct(pct);
      });
      if (target === 'cover') {
        onChangeCoverImageUrl(uploaded.url);
      } else if (target === 'photo') {
        onChangeImages([
          ...images,
          { url: uploaded.url, captionAr: file.name, captionEn: file.name },
        ].slice(0, 10));
      } else {
        onChangeVideos([
          ...videos,
          { url: uploaded.url, titleAr: file.name, titleEn: file.name, posterUrl: '' },
        ].slice(0, 6));
      }
    } catch (err) {
      setUploadErr(
        err instanceof Error
          ? err.message
          : isAr
          ? 'تعذر رفع الملف. يمكنك لصق الرابط المباشر مباشرة.'
          : 'Upload failed. You can paste a direct HTTPS URL instead.'
      );
    } finally {
      setUploadingTarget(null);
      setUploadPct(0);
    }
  };

  const openBlobPicker = async (target: 'cover' | 'photo' | 'video') => {
    setPickerTarget(target);
    setBlobLoading(true);
    setUploadErr(null);
    try {
      const res = await listBlobWarehouse({ limit: 80 });
      setBlobConfigured(res.configured);
      setBlobItems(
        res.blobs.filter((b) =>
          target === 'video' ? b.kind === 'video' : b.kind === 'image'
        )
      );
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : String(err));
    } finally {
      setBlobLoading(false);
    }
  };

  const handleAddPhotoByUrl = () => {
    const clean = newPhotoUrl.trim();
    if (!clean) return;
    onChangeImages(
      [
        ...images,
        {
          url: clean,
          captionAr: newPhotoCapAr.trim(),
          captionEn: newPhotoCapEn.trim(),
        },
      ].slice(0, 10)
    );
    setNewPhotoUrl('');
    setNewPhotoCapAr('');
    setNewPhotoCapEn('');
  };

  const handleAddVideoByUrl = () => {
    const clean = newVideoUrl.trim();
    if (!clean) return;
    onChangeVideos(
      [
        ...videos,
        {
          url: clean,
          titleAr: newVideoTitleAr.trim(),
          titleEn: newVideoTitleEn.trim(),
          posterUrl: newVideoPoster.trim(),
        },
      ].slice(0, 6)
    );
    setNewVideoUrl('');
    setNewVideoTitleAr('');
    setNewVideoTitleEn('');
    setNewVideoPoster('');
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChangeImages(copy);
  };

  const moveVideo = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= videos.length) return;
    const copy = [...videos];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChangeVideos(copy);
  };

  return (
    <div className="space-y-5 rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)]/55 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cmd-border)] pb-3">
        <div className="flex items-center gap-2 font-display text-sm font-semibold text-[var(--cmd-text)]">
          <ImageIcon size={16} className="text-[var(--cmd-accent)]" />
          <span>
            {isAr
              ? 'استوديو الصور والفيديوهات للمنشور والتطبيق'
              : 'Application & Post Media Studio (Photos & Videos)'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--cmd-muted)]">
          {images.length}/10 {isAr ? 'صور' : 'photos'} · {videos.length}/6{' '}
          {isAr ? 'فيديو' : 'videos'}
        </span>
      </div>

      {uploadErr && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-600 dark:text-amber-300"
        >
          <span>{uploadErr}</span>
          <button
            type="button"
            onClick={() => setUploadErr(null)}
            className="cursor-pointer opacity-75 hover:opacity-100"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* 1. Cover Image */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-[var(--cmd-text)]">
            {isAr ? 'صورة الغلاف الرئيسية (Cover)' : 'Primary Cover Artwork URL'}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void handleUploadFile(file, 'cover');
              }}
            />
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              disabled={uploadingTarget !== null}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
            >
              <Upload size={12} />
              <span>
                {uploadingTarget === 'cover'
                  ? `${uploadPct}%`
                  : isAr
                  ? 'رفع صورة'
                  : 'Upload Image'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void openBlobPicker('cover')}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer"
            >
              <FolderOpen size={12} />
              <span>{isAr ? 'من المستودع' : 'From Blob'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-start sm:items-center">
          <input
            dir="ltr"
            type="text"
            inputMode="url"
            value={coverImageUrl}
            onChange={(e) => onChangeCoverImageUrl(e.target.value)}
            placeholder="https://... or /api/blob/file?..."
            className="min-h-[38px] flex-1 w-full rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-3 font-mono"
          />
          {coverImageUrl.trim() && (
            <div className="flex items-center gap-2 shrink-0">
              <img
                src={coverImageUrl}
                alt="Cover preview"
                referrerPolicy="no-referrer"
                className="h-10 w-16 rounded-lg border border-[var(--cmd-border)] object-cover bg-[var(--cmd-surface)]"
              />
              <button
                type="button"
                onClick={() => onChangeCoverImageUrl('')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                aria-label="Clear cover"
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Photo Gallery */}
      <div className="space-y-3 border-t border-[var(--cmd-border)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--cmd-text)]">
            <ImageIcon size={14} className="text-[var(--cmd-accent)]" />
            <span>
              {isAr ? 'معرض الصور الإضافية (حتى 10 صور)' : 'Additional Photos Gallery (up to 10)'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void handleUploadFile(file, 'photo');
              }}
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={uploadingTarget !== null || images.length >= 10}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--cmd-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--cmd-on-primary)] cursor-pointer disabled:opacity-45"
            >
              <Upload size={12} />
              <span>
                {uploadingTarget === 'photo'
                  ? `${uploadPct}%`
                  : isAr
                  ? 'رفع صورة للمعرض'
                  : 'Upload Photo'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void openBlobPicker('photo')}
              disabled={images.length >= 10}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-45"
            >
              <FolderOpen size={12} />
              <span>{isAr ? 'إضافة من المستودع' : 'Pick from Blob'}</span>
            </button>
          </div>
        </div>

        {/* Add photo by URL row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            dir="ltr"
            type="text"
            inputMode="url"
            value={newPhotoUrl}
            onChange={(e) => setNewPhotoUrl(e.target.value)}
            placeholder={isAr ? 'رابط الصورة (https://...)' : 'Image URL (https://...)'}
            className="sm:col-span-5 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 font-mono"
          />
          <input
            dir="rtl"
            type="text"
            value={newPhotoCapAr}
            onChange={(e) => setNewPhotoCapAr(e.target.value)}
            placeholder={isAr ? 'وصف عربي (اختياري)' : 'Arabic caption (opt)'}
            className="sm:col-span-3 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
          />
          <input
            dir="ltr"
            type="text"
            value={newPhotoCapEn}
            onChange={(e) => setNewPhotoCapEn(e.target.value)}
            placeholder={isAr ? 'وصف إنجليزي (اختياري)' : 'English caption (opt)'}
            className="sm:col-span-2 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
          />
          <button
            type="button"
            disabled={!newPhotoUrl.trim() || images.length >= 10}
            onClick={handleAddPhotoByUrl}
            className="sm:col-span-2 inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border border-[var(--cmd-accent)] bg-[var(--cmd-accent)]/15 px-3 font-semibold text-[var(--cmd-accent)] hover:bg-[var(--cmd-accent)] hover:text-white cursor-pointer disabled:opacity-40"
          >
            <Plus size={13} />
            <span>{isAr ? 'إضافة' : 'Add'}</span>
          </button>
        </div>

        {images.length > 0 && (
          <div className="space-y-2">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-2.5"
              >
                <img
                  src={img.url}
                  alt={img.captionEn || `Photo ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-12 w-16 shrink-0 rounded-md border border-[var(--cmd-border)] object-cover bg-[var(--cmd-bg)]"
                />
                <div className="grid flex-1 grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    dir="ltr"
                    type="text"
                    inputMode="url"
                    value={img.url}
                    onChange={(e) => {
                      const next = [...images];
                      next[idx] = { ...img, url: e.target.value };
                      onChangeImages(next);
                    }}
                    className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-mono text-[11px]"
                  />
                  <input
                    dir="rtl"
                    type="text"
                    value={img.captionAr || ''}
                    onChange={(e) => {
                      const next = [...images];
                      next[idx] = { ...img, captionAr: e.target.value };
                      onChangeImages(next);
                    }}
                    placeholder={isAr ? 'وصف عربي' : 'Arabic caption'}
                    className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 text-[11px]"
                  />
                  <input
                    dir="ltr"
                    type="text"
                    value={img.captionEn || ''}
                    onChange={(e) => {
                      const next = [...images];
                      next[idx] = { ...img, captionEn: e.target.value };
                      onChangeImages(next);
                    }}
                    placeholder={isAr ? 'وصف إنجليزي' : 'English caption'}
                    className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 text-[11px]"
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveImage(idx, -1)}
                    disabled={idx === 0}
                    className="h-8 w-8 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(idx, 1)}
                    disabled={idx === images.length - 1}
                    className="h-8 w-8 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeImages(images.filter((_, i) => i !== idx))}
                    className="h-8 w-8 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Video Gallery */}
      <div className="space-y-3 border-t border-[var(--cmd-border)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--cmd-text)]">
            <Film size={14} className="text-amber-500" />
            <span>
              {isAr
                ? 'فيديوهات العرض (YouTube / Vimeo / MP4 / مستودع Blob)'
                : 'Showcase Videos (YouTube, Vimeo, MP4/WebM or Blob)'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void handleUploadFile(file, 'video');
              }}
            />
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              disabled={uploadingTarget !== null || videos.length >= 6}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer disabled:opacity-45"
            >
              <Upload size={12} />
              <span>
                {uploadingTarget === 'video'
                  ? `${uploadPct}%`
                  : isAr
                  ? 'رفع فيديو'
                  : 'Upload Video'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void openBlobPicker('video')}
              disabled={videos.length >= 6}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 py-1 text-[11px] font-semibold hover:border-[var(--cmd-accent)] cursor-pointer disabled:opacity-45"
            >
              <FolderOpen size={12} />
              <span>{isAr ? 'من المستودع' : 'Pick Video'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            dir="ltr"
            type="text"
            inputMode="url"
            value={newVideoUrl}
            onChange={(e) => setNewVideoUrl(e.target.value)}
            placeholder={
              isAr
                ? 'رابط فيديو (MP4 / YouTube / Vimeo)'
                : 'Video URL (MP4 / YouTube / Vimeo)'
            }
            className="sm:col-span-4 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5 font-mono"
          />
          <input
            dir="rtl"
            type="text"
            value={newVideoTitleAr}
            onChange={(e) => setNewVideoTitleAr(e.target.value)}
            placeholder={isAr ? 'عنوان الفيديو بالعربية' : 'Title (Arabic)'}
            className="sm:col-span-3 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
          />
          <input
            dir="ltr"
            type="text"
            value={newVideoTitleEn}
            onChange={(e) => setNewVideoTitleEn(e.target.value)}
            placeholder={isAr ? 'عنوان بالإنجليزية' : 'Title (English)'}
            className="sm:col-span-2 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2.5"
          />
          <input
            dir="ltr"
            type="text"
            inputMode="url"
            value={newVideoPoster}
            onChange={(e) => setNewVideoPoster(e.target.value)}
            placeholder={isAr ? 'صورة مصغرة (اختياري)' : 'Poster URL (opt)'}
            className="sm:col-span-1 min-h-[36px] rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] px-2 font-mono"
          />
          <button
            type="button"
            disabled={!newVideoUrl.trim() || videos.length >= 6}
            onClick={handleAddVideoByUrl}
            className="sm:col-span-2 inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg border border-amber-500 bg-amber-500/15 px-3 font-semibold text-amber-600 dark:text-amber-300 hover:bg-amber-500 hover:text-white cursor-pointer disabled:opacity-40"
          >
            <Plus size={13} />
            <span>{isAr ? 'إضافة فيديو' : 'Add Video'}</span>
          </button>
        </div>

        {videos.length > 0 && (
          <div className="space-y-2.5">
            {videos.map((vid, idx) => {
              const parsed = parseVideoUrl(vid.url);
              return (
                <div
                  key={`${vid.url}-${idx}`}
                  className="flex flex-col md:flex-row md:items-center gap-3 rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-2.5"
                >
                  <div className="w-full md:w-32 aspect-video shrink-0 overflow-hidden rounded border border-[var(--cmd-border)] bg-black">
                    {parsed?.kind === 'youtube' || parsed?.kind === 'vimeo' ? (
                      <iframe
                        src={parsed.embedUrl}
                        title={vid.titleEn || `Video ${idx + 1}`}
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <video
                        src={vid.url}
                        poster={vid.posterUrl || undefined}
                        controls
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>
                  <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      dir="ltr"
                      type="text"
                      inputMode="url"
                      value={vid.url}
                      onChange={(e) => {
                        const next = [...videos];
                        next[idx] = { ...vid, url: e.target.value };
                        onChangeVideos(next);
                      }}
                      className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-mono text-[11px]"
                    />
                    <input
                      dir="ltr"
                      type="text"
                      inputMode="url"
                      value={vid.posterUrl || ''}
                      onChange={(e) => {
                        const next = [...videos];
                        next[idx] = { ...vid, posterUrl: e.target.value };
                        onChangeVideos(next);
                      }}
                      placeholder={isAr ? 'صورة الغلاف للفيديو' : 'Poster URL'}
                      className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 font-mono text-[11px]"
                    />
                    <input
                      dir="rtl"
                      type="text"
                      value={vid.titleAr || ''}
                      onChange={(e) => {
                        const next = [...videos];
                        next[idx] = { ...vid, titleAr: e.target.value };
                        onChangeVideos(next);
                      }}
                      placeholder={isAr ? 'عنوان عربي' : 'Arabic title'}
                      className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 text-[11px]"
                    />
                    <input
                      dir="ltr"
                      type="text"
                      value={vid.titleEn || ''}
                      onChange={(e) => {
                        const next = [...videos];
                        next[idx] = { ...vid, titleEn: e.target.value };
                        onChangeVideos(next);
                      }}
                      placeholder={isAr ? 'عنوان إنجليزي' : 'English title'}
                      className="min-h-[32px] rounded border border-[var(--cmd-border)] bg-[var(--cmd-bg)] px-2 text-[11px]"
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveVideo(idx, -1)}
                      disabled={idx === 0}
                      className="h-8 w-8 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveVideo(idx, 1)}
                      disabled={idx === videos.length - 1}
                      className="h-8 w-8 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] disabled:opacity-35 cursor-pointer"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeVideos(videos.filter((_, i) => i !== idx))}
                      className="h-8 w-8 inline-flex items-center justify-center rounded border border-[var(--cmd-border)] text-red-500 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Inline Blob Picker Modal */}
      {pickerTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPickerTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--cmd-border)] bg-[var(--cmd-surface)] p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-[var(--cmd-border)] pb-3">
              <strong className="font-display text-sm">
                {pickerTarget === 'video'
                  ? isAr
                    ? 'اختيار فيديو من مستودع Blob'
                    : 'Pick Video from Blob Warehouse'
                  : isAr
                  ? 'اختيار صورة من مستودع Blob'
                  : 'Pick Image from Blob Warehouse'}
              </strong>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[var(--cmd-border)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {blobLoading ? (
              <div className="py-8 text-center text-[var(--cmd-muted)]">
                <RefreshCw size={18} className="mx-auto mb-2 animate-spin" />
                <span>{isAr ? 'جارٍ تحميل المستودع...' : 'Loading warehouse...'}</span>
              </div>
            ) : !blobConfigured ? (
              <p className="rounded-lg border border-[var(--cmd-border)] bg-[var(--cmd-bg)] p-4 text-[var(--cmd-muted)]">
                {isAr
                  ? 'مستودع Blob السحابي غير مفعّل بعد — يمكنك لصق أي رابط صورة أو فيديو HTTPS مباشرة في الحقول.'
                  : 'Blob storage token is not configured yet — you can still paste any HTTPS photo or video URL directly.'}
              </p>
            ) : blobItems.length === 0 ? (
              <p className="py-6 text-center text-[var(--cmd-muted)]">
                {isAr
                  ? 'لا توجد ملفات مطابقة في المستودع. استخدم زر "رفع" لإضافة ملف جديد.'
                  : 'No matching files in Blob warehouse yet. Use the Upload button above.'}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {blobItems.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => {
                      if (pickerTarget === 'cover') {
                        onChangeCoverImageUrl(item.url);
                      } else if (pickerTarget === 'photo') {
                        onChangeImages(
                          [
                            ...images,
                            { url: item.url, captionAr: item.suggestedTitle, captionEn: item.suggestedTitle },
                          ].slice(0, 10)
                        );
                      } else {
                        onChangeVideos(
                          [
                            ...videos,
                            { url: item.url, titleAr: item.suggestedTitle, titleEn: item.suggestedTitle, posterUrl: '' },
                          ].slice(0, 6)
                        );
                      }
                      setPickerTarget(null);
                    }}
                    className="group overflow-hidden rounded-xl border border-[var(--cmd-border)] bg-[var(--cmd-bg)] text-start hover:border-[var(--cmd-accent)] cursor-pointer"
                  >
                    {item.kind === 'image' ? (
                      <img
                        src={item.url}
                        alt={item.fileName}
                        referrerPolicy="no-referrer"
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      <div className="aspect-video w-full bg-black flex items-center justify-center text-amber-400">
                        <Film size={24} />
                      </div>
                    )}
                    <div className="p-2 truncate font-mono text-[10px]">{item.fileName}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
