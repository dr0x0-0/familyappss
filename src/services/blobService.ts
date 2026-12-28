import { auth } from '../firebase';
import type { BlobWarehouseItem } from '../server/blobHelpers';

export type { BlobWarehouseItem, BlobItemKind } from '../server/blobHelpers';

export interface BlobListResponse {
  configured: boolean;
  blobs: BlobWarehouseItem[];
  cursor: string | null;
  hasMore: boolean;
  reason?: 'missing_token' | 'api_unavailable';
}

export interface BlobStatusResponse {
  configured: boolean;
  reason?: 'missing_token' | 'api_unavailable';
}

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

  const data = (await res.json()) as { configured?: boolean };
  return {
    configured: Boolean(data.configured),
    reason: data.configured ? undefined : 'missing_token',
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

export async function uploadFileToBlobWarehouse(
  file: File,
  folder = 'apps',
  onProgress?: (percent: number) => void
): Promise<BlobWarehouseItem> {
  const token = await getOwnerBearerToken();
  const qs = new URLSearchParams({
    filename: file.name,
    folder,
  });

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
          reject(new Error(err.error || `Upload failed (${xhr.status})`));
        } catch {
          reject(new Error(`Upload failed (${xhr.status})`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error while uploading file to Vercel Blob.'));
    };

    xhr.send(file);
  });
}

export async function deleteBlobWarehouseItem(url: string): Promise<void> {
  const token = await getOwnerBearerToken();
  const res = await fetch('/api/blob/item', {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || `Delete failed (${res.status})`);
  }
}
