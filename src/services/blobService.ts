import { upload as clientBlobUpload } from '@vercel/blob/client';
import { auth } from '../firebase';
import {
  sanitizeBlobPath,
  toBlobWarehouseItem,
  type BlobAccessLevel,
  type BlobTokenMeta,
  type BlobWarehouseItem,
} from '../server/blobHelpers';

export type {
  BlobWarehouseItem,
  BlobItemKind,
  BlobAccessLevel,
  BlobTokenMeta,
} from '../server/blobHelpers';

export type BlobUnconfiguredReason = 'missing_token' | 'api_unavailable' | 'invalid_token';
export type BlobTokenErrorKind =
  | 'access_denied'
  | 'store_not_found'
  | 'store_suspended'
  | 'wrong_token_type'
  | 'upstream_error';

export interface BlobListResponse {
  configured: boolean;
  access?: BlobAccessLevel | 'unknown';
  blobs: BlobWarehouseItem[];
  cursor: string | null;
  hasMore: boolean;
  reason?: BlobUnconfiguredReason;
  tokenErrorKind?: BlobTokenErrorKind;
  tokenMeta?: BlobTokenMeta;
}

export interface BlobStatusResponse {
  configured: boolean;
  access?: BlobAccessLevel | 'unknown';
  reason?: BlobUnconfiguredReason;
  tokenErrorKind?: BlobTokenErrorKind;
  tokenMeta?: BlobTokenMeta;
}

const SERVERLESS_PROXY_MAX_BYTES = 3.5 * 1024 * 1024; // 3.5 MB (safe under Vercel's 4.5 MB cap)

async function getOwnerBearerToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Owner sign-in is required to access the Vercel Blob store.');
  }
  return user.getIdToken();
}

export async function getBlobWarehouseStatus(): Promise<BlobStatusResponse> {
  const token = await getOwnerBearerToken();
  const res = await fetch('/api/blob/status', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Blob status check failed (${res.status})`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return { configured: false, reason: 'api_unavailable' };
  }

  const data = (await res.json()) as {
    configured?: boolean;
    access?: BlobAccessLevel | 'unknown';
    reason?: BlobUnconfiguredReason;
    tokenErrorKind?: BlobTokenErrorKind;
    tokenMeta?: BlobTokenMeta;
  };
  return {
    configured: Boolean(data.configured),
    access: data.access,
    reason: data.configured ? undefined : data.reason || 'missing_token',
    tokenErrorKind: data.tokenErrorKind,
    tokenMeta: data.tokenMeta,
  };
}

export async function listBlobWarehouse(params?: {
  prefix?: string;
  cursor?: string;
  limit?: number;
}): Promise<BlobListResponse> {
  const token = await getOwnerBearerToken();
  const qs = new URLSearchParams();
  if (params?.prefix) qs.set('prefix', params.prefix);
  if (params?.cursor) qs.set('cursor', params.cursor);
  if (params?.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  const res = await fetch(`/api/blob/list${query ? `?${query}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Blob store request failed (${res.status})`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return {
      configured: false,
      blobs: [],
      cursor: null,
      hasMore: false,
      reason: 'api_unavailable',
    };
  }

  return (await res.json()) as BlobListResponse;
}

function isAccessModeError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('public access on a private store') ||
    msg.includes('private access on a public store') ||
    msg.includes('cannot use public access') ||
    msg.includes('cannot use private access') ||
    msg.includes('blobaccesserror')
  );
}

async function uploadViaDirectClientToken(params: {
  file: File;
  pathname: string;
  token: string;
  preferredAccess?: BlobAccessLevel | 'unknown';
  onProgress?: (percent: number) => void;
}): Promise<BlobWarehouseItem> {
  const { file, pathname, token, preferredAccess, onProgress } = params;
  const primaryAccess: BlobAccessLevel = preferredAccess === 'public' ? 'public' : 'private';
  const fallbackAccess: BlobAccessLevel = primaryAccess === 'private' ? 'public' : 'private';

  const runDirectUpload = async (access: BlobAccessLevel) =>
    clientBlobUpload(pathname, file, {
      access,
      handleUploadUrl: '/api/blob/client-upload',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      contentType: file.type || undefined,
      multipart: file.size > 8 * 1024 * 1024,
      onUploadProgress: (ev) => {
        if (onProgress) {
          onProgress(Math.min(100, Math.round(ev.percentage)));
        }
      },
    });

  let putResult;
  try {
    putResult = await runDirectUpload(primaryAccess);
  } catch (err) {
    if (!isAccessModeError(err)) throw err;
    putResult = await runDirectUpload(fallbackAccess);
  }

  return toBlobWarehouseItem({
    url: putResult.url,
    downloadUrl: putResult.downloadUrl,
    pathname: putResult.pathname,
    size: file.size,
    uploadedAt: new Date(),
  });
}

async function uploadViaServerlessProxy(params: {
  file: File;
  folder: string;
  token: string;
  preferredAccess?: BlobAccessLevel | 'unknown';
  onProgress?: (percent: number) => void;
}): Promise<BlobWarehouseItem> {
  const { file, folder, token, preferredAccess, onProgress } = params;
  const qs = new URLSearchParams({
    filename: file.name,
    folder,
  });
  if (preferredAccess === 'private' || preferredAccess === 'public') {
    qs.set('access', preferredAccess);
  }

  return new Promise<BlobWarehouseItem>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/blob/upload?${qs.toString()}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as { item: BlobWarehouseItem };
          resolve(parsed.item);
        } catch {
          reject(new Error('Invalid response received after upload.'));
        }
      } else {
        try {
          const err = JSON.parse(xhr.responseText) as { error?: string };
          const errorObj = new Error(err.error || `Upload failed (${xhr.status})`) as Error & {
            statusCode?: number;
          };
          errorObj.statusCode = xhr.status;
          reject(errorObj);
        } catch {
          const errorObj = new Error(`Upload failed (${xhr.status})`) as Error & {
            statusCode?: number;
          };
          errorObj.statusCode = xhr.status;
          reject(errorObj);
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading file to Vercel Blob.'));
    };

    xhr.send(file);
  });
}

export async function uploadFileToBlobWarehouse(
  file: File,
  folder = 'apps',
  onProgress?: (percent: number) => void,
  preferredAccess?: BlobAccessLevel | 'unknown'
): Promise<BlobWarehouseItem> {
  const token = await getOwnerBearerToken();
  const safePath = sanitizeBlobPath(file.name, folder);

  if (file.size > SERVERLESS_PROXY_MAX_BYTES) {
    return uploadViaDirectClientToken({
      file,
      pathname: safePath,
      token,
      preferredAccess,
      onProgress,
    });
  }

  try {
    return await uploadViaServerlessProxy({
      file,
      folder,
      token,
      preferredAccess,
      onProgress,
    });
  } catch (err) {
    const statusCode = (err as Error & { statusCode?: number }).statusCode;
    if (statusCode === 413) {
      return uploadViaDirectClientToken({
        file,
        pathname: safePath,
        token,
        preferredAccess,
        onProgress,
      });
    }
    throw err;
  }
}

export async function deleteBlobWarehouseItem(
  target: string | Pick<BlobWarehouseItem, 'storageUrl' | 'url' | 'pathname'>
): Promise<void> {
  const token = await getOwnerBearerToken();
  const payload =
    typeof target === 'string'
      ? { url: target }
      : { url: target.storageUrl || target.url, pathname: target.pathname };

  const res = await fetch('/api/blob/item', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Delete failed (${res.status})`);
  }
}
