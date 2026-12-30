import crypto from 'node:crypto';

export type VerificationPurpose = 'subscribe' | 'support';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const configured = process.env.EMAIL_VERIFICATION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  return EPHEMERAL_SECRET;
}

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().slice(0, 160);
}

export function isValidEmailAddress(email: string): boolean {
  if (!email || email.length < 5 || email.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function generateVerificationCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function hashValue(input: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(input)
    .digest('hex');
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const usedChallengeNonces = new Set<string>();
const rateLimitBuckets = new Map<string, { count: number; resetAtMs: number }>();

export function checkVerificationRateLimit(key: string, maxRequests = 5, windowMs = 10 * 60_000): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  const existing = rateLimitBuckets.get(key);
  if (!existing || now >= existing.resetAtMs) {
    rateLimitBuckets.set(key, { count: 1, resetAtMs: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAtMs - now) / 1000)),
    };
  }
  existing.count += 1;
  rateLimitBuckets.set(key, existing);
  return { allowed: true, retryAfterSec: 0 };
}

export interface ChallengePayload {
  emailHash: string;
  codeHash: string;
  purpose: VerificationPurpose;
  nonce: string;
  exp: number;
}

export function createChallengeToken(
  email: string,
  code: string,
  purpose: VerificationPurpose,
  ttlSec = 600
): { challengeToken: string; expiresAt: number } {
  const nonce = crypto.randomBytes(12).toString('hex');
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const payload: ChallengePayload = {
    emailHash: hashValue(`email:${email}`),
    codeHash: hashValue(`code:${nonce}:${email}:${code}`),
    purpose,
    nonce,
    exp,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);
  return {
    challengeToken: `${encoded}.${sig}`,
    expiresAt: exp * 1000,
  };
}

export interface VerifiedOwnershipPayload {
  emailHash: string;
  purpose: VerificationPurpose;
  exp: number;
}

export function verifyChallengeCode(params: {
  email: string;
  code: string;
  purpose: VerificationPurpose;
  challengeToken: string;
}): { valid: boolean; reason?: string; verificationToken?: string } {
  const parts = params.challengeToken.split('.');
  if (parts.length !== 2) {
    return { valid: false, reason: 'Malformed verification challenge' };
  }
  const [encoded, sig] = parts;
  const expectedSig = signPayload(encoded);
  if (!safeEqual(sig, expectedSig)) {
    return { valid: false, reason: 'Invalid verification signature' };
  }

  let payload: ChallengePayload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as ChallengePayload;
  } catch {
    return { valid: false, reason: 'Corrupt verification challenge' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return { valid: false, reason: 'Verification code expired' };
  }
  if (payload.purpose !== params.purpose) {
    return { valid: false, reason: 'Verification purpose mismatch' };
  }
  if (usedChallengeNonces.has(payload.nonce)) {
    return { valid: false, reason: 'Verification code already used' };
  }

  const expectedEmailHash = hashValue(`email:${params.email}`);
  if (!safeEqual(payload.emailHash, expectedEmailHash)) {
    return { valid: false, reason: 'Email address does not match challenge' };
  }

  const cleanCode = params.code.trim();
  const expectedCodeHash = hashValue(`code:${payload.nonce}:${params.email}:${cleanCode}`);
  if (!safeEqual(payload.codeHash, expectedCodeHash)) {
    return { valid: false, reason: 'Incorrect verification code' };
  }

  // Mark nonce as single-use (cap memory usage safely)
  if (usedChallengeNonces.size > 5000) {
    usedChallengeNonces.clear();
  }
  usedChallengeNonces.add(payload.nonce);

  const verifiedPayload: VerifiedOwnershipPayload = {
    emailHash: expectedEmailHash,
    purpose: params.purpose,
    exp: nowSec + 1800, // 30 minutes to complete ticket / subscribe submission
  };
  const vEncoded = Buffer.from(JSON.stringify(verifiedPayload), 'utf8').toString('base64url');
  const vSig = signPayload(vEncoded);
  return {
    valid: true,
    verificationToken: `${vEncoded}.${vSig}`,
  };
}

export function verifyOwnershipToken(
  token: string,
  email: string,
  purpose: VerificationPurpose
): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  if (!safeEqual(sig, signPayload(encoded))) return false;
  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as VerifiedOwnershipPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return false;
    if (payload.purpose !== purpose) return false;
    return safeEqual(payload.emailHash, hashValue(`email:${email}`));
  } catch {
    return false;
  }
}

export function generateTicketId(): string {
  const num = crypto.randomInt(10000, 99999);
  const tag = crypto.randomBytes(1).toString('hex').toUpperCase();
  return `FA-${num}${tag}`;
}
