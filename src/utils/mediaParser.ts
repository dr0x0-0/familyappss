export type ParsedVideoSource =
  | { kind: 'youtube'; embedUrl: string; videoId: string }
  | { kind: 'vimeo'; embedUrl: string; videoId: string }
  | { kind: 'direct'; src: string };

/**
 * Returns true for bundled static `/src/assets/images/` AI mockup photos
 * so typographic posters and kinetic billboards replace them by default,
 * while still honoring custom HTTPS/Blob URLs uploaded by the owner.
 */
export function isBundledAiAssetUrl(rawUrl?: string | null): boolean {
  const val = (rawUrl || '').trim();
  if (!val) return false;
  return (
    val.startsWith('/src/assets/images/') ||
    val.startsWith('src/assets/images/')
  );
}

export function resolveCustomExternalImageUrl(rawUrl?: string | null): string {
  const val = (rawUrl || '').trim();
  if (!val || isBundledAiAssetUrl(val)) return '';
  return val;
}

export function parseVideoUrl(
  rawUrl: string,
  options?: { autoPlayMuted?: boolean }
): ParsedVideoSource | null {
  const urlStr = rawUrl.trim();
  if (!urlStr) return null;

  const autoPlayQuery = options?.autoPlayMuted
    ? '&autoplay=1&mute=1&playsinline=1'
    : '';

  if (urlStr.startsWith('/') && !urlStr.startsWith('//')) {
    return { kind: 'direct', src: urlStr };
  }

  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }

    const host = parsed.hostname.toLowerCase();

    // YouTube watch / short / embed / youtu.be
    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      let videoId = parsed.searchParams.get('v') || '';
      if (!videoId && parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.replace('/shorts/', '').split('/')[0] || '';
      }
      if (!videoId && parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.replace('/embed/', '').split('/')[0] || '';
      }
      if (videoId) {
        const cleanId = encodeURIComponent(videoId);
        return {
          kind: 'youtube',
          videoId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${cleanId}?rel=0&loop=1&playlist=${cleanId}${autoPlayQuery}`,
        };
      }
    }

    if (host === 'youtu.be') {
      const videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
      if (videoId) {
        const cleanId = encodeURIComponent(videoId);
        return {
          kind: 'youtube',
          videoId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${cleanId}?rel=0&loop=1&playlist=${cleanId}${autoPlayQuery}`,
        };
      }
    }

    // Vimeo
    if (host.includes('vimeo.com')) {
      const segments = parsed.pathname.split('/').filter(Boolean);
      const id = segments[segments.length - 1] || '';
      if (/^\d+$/.test(id)) {
        const vimeoAuto = options?.autoPlayMuted ? '?autoplay=1&muted=1&loop=1' : '';
        return {
          kind: 'vimeo',
          videoId: id,
          embedUrl: `https://player.vimeo.com/video/${id}${vimeoAuto}`,
        };
      }
    }

    return { kind: 'direct', src: urlStr };
  } catch {
    return null;
  }
}
