import {
  BlobAccessError,
  BlobStoreNotFoundError,
  BlobStoreSuspendedError,
  head,
  issueSignedToken,
  list,
  presignUrl,
  put,
  type PutBlobResult,
} from '@vercel/blob';
import { isPrivateVercelBlobUrl } from './blobHelpers';

export type BlobStoreAccessMode = 'private' | 'public';
export type BlobTokenErrorKind =
  | 'access_denied'
  | 'store_not_found'
  | 'store_suspended'
  | 'wrong_token_type'
  | 'upstream_error';

export function classifyBlobError(err: unknown): BlobTokenErrorKind | null {
  if (!err) return null;
  if (err instanceof BlobAccessError) return 'access_denied';
  if (err instanceof BlobStoreNotFoundError) return 'store_not_found';
  if (err instanceof BlobStoreSuspendedError) return 'store_suspended';
  if (!(err instanceof Error)) return null;

  const msg = err.message.toLowerCase();
  if (msg.includes('client token') || msg.includes('read-write') || msg.includes('read–write')) {
    return 'wrong_token_type';
  }
  if (msg.includes('store does not exist') || msg.includes('store_not_found')) {
    return 'store_not_found';
  }
  if (msg.includes('suspended')) {
    return 'store_suspended';
  }
  if (
    msg.includes('access denied') ||
    msg.includes('forbidden') ||
    msg.includes('valid token') ||
    msg.includes('no blob credentials')
  ) {
    return 'access_denied';
  }
  return null;
}

export function sanitizeLookupPathname(rawPathname: unknown): string | null {
  if (typeof rawPathname !== 'string') return null;
  let cleaned = rawPathname.trim();
  if (!cleaned || cleaned.length > 500) return null;

  // Allow URL-encoded inputs if passed double-encoded, or keep valid UTF-8 characters (Arabic/spaces)
  if (cleaned.includes('\0') || cleaned.includes('\\')) return null;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned) || cleaned.startsWith('//')) return null;

  cleaned = cleaned.replace(/^\/+/, '');
  if (!cleaned) return null;

  const segments = cleaned.split('/');
  if (segments.some((seg) => seg === '.' || seg === '..' || seg.length === 0)) {
    return null;
  }

  return cleaned;
}

export function isBlobAccessMismatchError(err: unknown): boolean {
  if (err instanceof BlobAccessError) return true;
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('public access on a private store') ||
    msg.includes('private access on a public store') ||
    msg.includes('cannot use public access') ||
    msg.includes('cannot use private access') ||
    msg.includes('access must be')
  );
}

export function detectStoreAccessFromBlobs(
  blobs: Array<{ url: string }>
): BlobStoreAccessMode | 'unknown' {
  for (const blob of blobs) {
    const urlStr = typeof blob.url === 'string' ? blob.url : '';
    if (isPrivateVercelBlobUrl(urlStr)) return 'private';
    if (urlStr.includes('.public.blob.vercel-storage.com')) {
      return 'public';
    }
  }
  return 'unknown';
}

export async function detectBlobStoreAccess(token: string): Promise<BlobStoreAccessMode | 'unknown'> {
  try {
    const sample = await list({ token, limit: 5 });
    return detectStoreAccessFromBlobs(sample.blobs);
  } catch {
    return 'unknown';
  }
}

export async function probeBlobStoreHealth(token: string): Promise<{
  valid: boolean;
  access: BlobStoreAccessMode | 'unknown';
  errorKind?: BlobTokenErrorKind;
}> {
  try {
    const sample = await list({ token, limit: 5 });
    return {
      valid: true,
      access: detectStoreAccessFromBlobs(sample.blobs),
    };
  } catch (err) {
    const classified = classifyBlobError(err);
    return {
      valid: false,
      access: 'unknown',
      errorKind: classified ?? 'upstream_error',
    };
  }
}

export async function putBlobAutoAccess(params: {
  pathname: string;
  body: Buffer | Blob | File | string | ArrayBuffer;
  token: string;
  contentType?: string;
  preferredAccess?: BlobStoreAccessMode | 'unknown';
}): Promise<PutBlobResult> {
  const { pathname, body, token, contentType, preferredAccess } = params;

  const detected =
    preferredAccess && preferredAccess !== 'unknown'
      ? preferredAccess
      : await detectBlobStoreAccess(token);

  // Default to trying 'private' first when unknown since private stores are explicitly requested,
  // and automatically retry the opposite access mode if Vercel Blob returns an access-mode mismatch.
  const firstAccess: BlobStoreAccessMode = detected === 'public' ? 'public' : 'private';
  const fallbackAccess: BlobStoreAccessMode = firstAccess === 'private' ? 'public' : 'private';

  try {
    return await put(pathname, body, {
      access: firstAccess,
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
  } catch (err) {
    if (!isBlobAccessMismatchError(err)) {
      throw err;
    }
    return await put(pathname, body, {
      access: fallbackAccess,
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
  }
}

export async function resolveBlobFileDeliveryUrl(params: {
  pathname: string;
  token: string;
  method?: string;
  download?: boolean;
}): Promise<{
  redirectUrl: string;
  access: BlobStoreAccessMode;
  pathname: string;
  contentType: string;
} | null> {
  const safePath = sanitizeLookupPathname(params.pathname);
  if (!safePath) return null;

  let meta;
  try {
    meta = await head(safePath, { token: params.token });
  } catch {
    return null;
  }

  const isPrivate = isPrivateVercelBlobUrl(meta.url);
  if (!isPrivate) {
    return {
      redirectUrl: params.download ? meta.downloadUrl || meta.url : meta.url,
      access: 'public',
      pathname: meta.pathname,
      contentType: meta.contentType,
    };
  }

  const validUntil = Date.now() + 30 * 60 * 1000;
  const op = params.method === 'HEAD' ? 'head' : 'get';
  const issued = await issueSignedToken({
    token: params.token,
    pathname: meta.pathname,
    operations: ['get', 'head'],
    validUntil,
  });
  const signed = await presignUrl(issued, {
    operation: op,
    pathname: meta.pathname,
    access: 'private',
    validUntil,
  });

  if (!signed.presignedUrl) return null;

  return {
    redirectUrl: signed.presignedUrl,
    access: 'private',
    pathname: meta.pathname,
    contentType: meta.contentType,
  };
}
