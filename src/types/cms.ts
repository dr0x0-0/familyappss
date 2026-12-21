import type { AppMediaImage, AppMediaVideo } from './ecosystem';

export interface AppReviewItem {
  id: string;
  appId: string;
  authorName: string;
  rating: number; // 1 to 5
  commentEn: string;
  commentAr: string;
  createdAtMs: number;
}

export interface SiteArticleItem {
  id: string;
  slug: string;
  appId?: string;
  titleEn: string;
  titleAr: string;
  excerptEn: string;
  excerptAr: string;
  contentEn: string;
  contentAr: string;
  coverImageUrl?: string;
  mediaImages?: AppMediaImage[];
  mediaVideos?: AppMediaVideo[];
  published: boolean;
  publishedAtMs: number;
}
