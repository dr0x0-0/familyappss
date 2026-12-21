import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let cachedGoogleCerts: CertCache | null = null;

function decodeBase64Url(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function parseJsonObject(buf: Buffer): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(buf.toString('utf8')) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function fetchGoogleFirebaseCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedGoogleCerts && now < cachedGoogleCerts.expiresAtMs) {
    return cachedGoogleCerts.certs;
  }

  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status})`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSec = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) : 3600;

  cachedGoogleCerts = {
    certs,
    expiresAtMs: now + maxAgeSec * 1000,
  };
  return certs;
}

export interface VerifiedOwnerClaims {
  uid: string;
  email: string;
  emailVerified: boolean;
}

export interface VerifyFirebaseTokenOptions {
  expectedProjectId: string;
  expectedOwnerEmail: string;
  nowSec?: number;
  fetchCerts?: () => Promise<Record<string, string>>;
}

export async function verifyOwnerFirebaseIdToken(
  token: string,
  options: VerifyFirebaseTokenOptions
): Promise<VerifiedOwnerClaims> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  if (!headerB64 || !payloadB64 || !signatureB64) {
    throw new Error('Incomplete Firebase ID token');
  }

  const header = parseJsonObject(decodeBase64Url(headerB64));
  const payload = parseJsonObject(decodeBase64Url(payloadB64));
  if (!header || !payload) {
    throw new Error('Invalid token JSON structure');
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid.trim()) {
    throw new Error('Unsupported token signing algorithm or missing key ID');
  }

  const nowSec = options.nowSec ?? Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${options.expectedProjectId}`;

  if (payload.aud !== options.expectedProjectId) {
    throw new Error('Token audience mismatch');
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error('Token issuer mismatch');
  }
  if (typeof payload.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 128) {
    throw new Error('Invalid token subject');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Firebase ID token expired');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Token issued-at timestamp invalid');
  }
  if (typeof payload.auth_time !== 'number' || payload.auth_time > nowSec + 300) {
    throw new Error('Token auth_time invalid');
  }
  if (payload.email_verified !== true || typeof payload.email !== 'string') {
    throw new Error('Owner account email must be verified');
  }
  if (payload.email.toLowerCase() !== options.expectedOwnerEmail.toLowerCase()) {
    throw new Error('Account not authorized for owner operations');
  }

  const loadCerts = options.fetchCerts ?? fetchGoogleFirebaseCerts;
  const certs = await loadCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Unknown signing certificate key ID');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signatureValid = verifier.verify(certPem, decodeBase64Url(signatureB64));
  if (!signatureValid) {
    throw new Error('Invalid Firebase ID token signature');
  }

  return {
    uid: payload.sub,
    email: payload.email,
    emailVerified: true,
  };
}

export interface OwnerAuthenticatedRequest extends Request {
  owner?: VerifiedOwnerClaims;
}

export function createRequireOwnerMiddleware(
  expectedProjectId: string,
  expectedOwnerEmail: string
) {
  return async (
    req: OwnerAuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing owner authorization token' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Empty owner authorization token' });
      return;
    }

    try {
      const claims = await verifyOwnerFirebaseIdToken(token, {
        expectedProjectId,
        expectedOwnerEmail,
      });
      req.owner = claims;
      next();
    } catch (err) {
      res.status(403).json({
        error: err instanceof Error ? err.message : 'Owner authentication failed',
      });
    }
  };
}
