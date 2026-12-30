import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  verifyOwnerFirebaseIdToken,
  type VerifiedOwnerClaims,
} from '../src/server/firebaseAuthVerify';
import {
  inspectBlobTokenMeta,
  normalizeBlobToken,
  type BlobTokenMeta,
} from '../src/server/blobHelpers';

export const OWNER_EMAIL = 'melsir025@gmail.com';
export const MAX_SERVERLESS_UPLOAD_BYTES = 4 * 1024 * 1024; // Safe under Vercel 4.5 MB limit

export function loadFirebaseProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    if (parsed.projectId && typeof parsed.projectId === 'string') {
      return parsed.projectId;
    }
  } catch {
    // Fall back to environment variable when config file is absent in serverless bundle
  }
  return process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0718629174';
}

export function getBlobToken(): string | null {
  return normalizeBlobToken(process.env.BLOB_READ_WRITE_TOKEN);
}

export function getBlobTokenDiagnostics(): BlobTokenMeta {
  return inspectBlobTokenMeta(process.env.BLOB_READ_WRITE_TOKEN);
}

export function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export function getRequestUrl(req: IncomingMessage): URL {
  const host = req.headers.host || 'localhost';
  return new URL(req.url || '/', `https://${host}`);
}

export function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0 && typeof forwarded[0] === 'string') {
    return forwarded[0].split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export async function authenticateOwner(
  req: IncomingMessage,
  res: ServerResponse
): Promise<VerifiedOwnerClaims | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendJson(res, 401, { error: 'Missing owner authorization token' });
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    sendJson(res, 401, { error: 'Empty owner authorization token' });
    return null;
  }

  try {
    return await verifyOwnerFirebaseIdToken(token, {
      expectedProjectId: loadFirebaseProjectId(),
      expectedOwnerEmail: OWNER_EMAIL,
    });
  } catch (err) {
    sendJson(res, 403, {
      error: err instanceof Error ? err.message : 'Owner authentication failed',
    });
    return null;
  }
}

export async function readRawBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      const err = new Error('Payload exceeds maximum allowed size.');
      (err as Error & { statusCode?: number }).statusCode = 413;
      throw err;
    }
    chunks.push(buf);
  }

  return Buffer.concat(chunks);
}

export async function readJsonBody(
  req: IncomingMessage,
  maxBytes = 64 * 1024
): Promise<Record<string, unknown> | null> {
  const maybeReq = req as IncomingMessage & { body?: unknown };
  if (maybeReq.body && typeof maybeReq.body === 'object' && !Buffer.isBuffer(maybeReq.body)) {
    return maybeReq.body as Record<string, unknown>;
  }
  if (typeof maybeReq.body === 'string' && maybeReq.body.trim().length > 0) {
    try {
      const parsed = JSON.parse(maybeReq.body) as unknown;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }

  const buf = await readRawBody(req, maxBytes);
  if (buf.length === 0) return null;
  try {
    const parsed = JSON.parse(buf.toString('utf8')) as unknown;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
