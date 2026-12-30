import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { AppReviewItem, SiteArticleItem } from '../types/cms';
import { sanitizePlainText } from '../utils/validation';

export async function fetchAllReviews(): Promise<AppReviewItem[]> {
  const path = 'app_reviews';
  try {
    const q = query(collection(db, 'app_reviews'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        appId: String(data.appId || 'wird'),
        authorName: String(data.authorName || 'Visitor'),
        rating: Number(data.rating || 5),
        commentEn: String(data.commentEn || ''),
        commentAr: String(data.commentAr || ''),
        createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAppReview(review: Omit<AppReviewItem, 'createdAtMs'>): Promise<void> {
  const path = `app_reviews/${review.id}`;
  try {
    await setDoc(doc(db, 'app_reviews', review.id), {
      id: review.id,
      appId: sanitizePlainText(review.appId).slice(0, 64) || 'wird',
      authorName: sanitizePlainText(review.authorName).slice(0, 50) || 'Visitor',
      rating: Math.min(5, Math.max(1, review.rating)),
      commentEn: sanitizePlainText(review.commentEn).slice(0, 400),
      commentAr: sanitizePlainText(review.commentAr).slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAppReviewRecord(id: string): Promise<void> {
  const path = `app_reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'app_reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function sanitizeArticleImages(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 10)
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      return {
        url: String(obj.url || '').trim().slice(0, 500),
        captionEn: sanitizePlainText(String(obj.captionEn || '')).slice(0, 140),
        captionAr: sanitizePlainText(String(obj.captionAr || '')).slice(0, 140),
      };
    })
    .filter((m) => m.url.length > 0);
}

function sanitizeArticleVideos(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 6)
    .map((item) => {
      const obj = (item || {}) as Record<string, unknown>;
      return {
        url: String(obj.url || '').trim().slice(0, 500),
        titleEn: sanitizePlainText(String(obj.titleEn || '')).slice(0, 140),
        titleAr: sanitizePlainText(String(obj.titleAr || '')).slice(0, 140),
        posterUrl: String(obj.posterUrl || '').trim().slice(0, 500),
      };
    })
    .filter((m) => m.url.length > 0);
}

export async function fetchAllArticles(): Promise<SiteArticleItem[]> {
  const path = 'site_articles';
  try {
    const q = query(collection(db, 'site_articles'), orderBy('publishedAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        slug: String(data.slug || d.id),
        appId: data.appId ? String(data.appId) : '',
        titleEn: String(data.titleEn || ''),
        titleAr: String(data.titleAr || ''),
        excerptEn: String(data.excerptEn || ''),
        excerptAr: String(data.excerptAr || ''),
        contentEn: String(data.contentEn || ''),
        contentAr: String(data.contentAr || ''),
        coverImageUrl: data.coverImageUrl ? String(data.coverImageUrl) : '',
        mediaImages: sanitizeArticleImages(data.mediaImages),
        mediaVideos: sanitizeArticleVideos(data.mediaVideos),
        published: Boolean(data.published),
        publishedAtMs: data.publishedAt?.toMillis ? data.publishedAt.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSiteArticle(article: Omit<SiteArticleItem, 'publishedAtMs'>): Promise<void> {
  const path = `site_articles/${article.id}`;
  try {
    await setDoc(doc(db, 'site_articles', article.id), {
      id: article.id,
      slug:
        article.slug
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 64) ||
        article.id.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 64) ||
        'article',
      appId: sanitizePlainText(article.appId || '').slice(0, 64),
      titleEn: sanitizePlainText(article.titleEn).slice(0, 120),
      titleAr: sanitizePlainText(article.titleAr).slice(0, 120),
      excerptEn: sanitizePlainText(article.excerptEn).slice(0, 300),
      excerptAr: sanitizePlainText(article.excerptAr).slice(0, 300),
      contentEn: sanitizePlainText(article.contentEn).slice(0, 5000),
      contentAr: sanitizePlainText(article.contentAr).slice(0, 5000),
      coverImageUrl: (article.coverImageUrl || '').trim().slice(0, 500),
      mediaImages: sanitizeArticleImages(article.mediaImages),
      mediaVideos: sanitizeArticleVideos(article.mediaVideos),
      published: Boolean(article.published),
      publishedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSiteArticleRecord(id: string): Promise<void> {
  const path = `site_articles/${id}`;
  try {
    await deleteDoc(doc(db, 'site_articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
