import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  checkVerificationRateLimit,
  isValidEmailAddress,
  normalizeEmail,
  verifyChallengeCode,
  type VerificationPurpose,
} from '../../src/server/emailVerification';
import { getClientIp, readJsonBody, sendJson } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  let body: Record<string, unknown> | null = null;
  try {
    body = await readJsonBody(req, 16 * 1024);
  } catch (err) {
    const status = (err as Error & { statusCode?: number }).statusCode === 413 ? 413 : 400;
    sendJson(res, status, { verified: false, error: 'Invalid request body.' });
    return;
  }

  const email = normalizeEmail(body?.email);
  const code = typeof body?.code === 'string' ? body.code.trim() : '';
  const purpose: VerificationPurpose = body?.purpose === 'support' ? 'support' : 'subscribe';
  const challengeToken =
    typeof body?.challengeToken === 'string' ? body.challengeToken.trim() : '';

  if (!isValidEmailAddress(email) || !/^\d{6}$/.test(code) || !challengeToken) {
    sendJson(res, 400, { verified: false, error: 'Invalid verification payload.' });
    return;
  }

  const clientIp = getClientIp(req);
  const verifyLimit = checkVerificationRateLimit(`verify:${clientIp}:${email}`, 10, 10 * 60_000);
  if (!verifyLimit.allowed) {
    res.setHeader('Retry-After', String(verifyLimit.retryAfterSec));
    sendJson(res, 429, { verified: false, error: 'Too many verification attempts.' });
    return;
  }

  const result = verifyChallengeCode({ email, code, purpose, challengeToken });
  if (!result.valid || !result.verificationToken) {
    sendJson(res, 400, { verified: false, error: result.reason || 'Verification failed.' });
    return;
  }

  sendJson(res, 200, {
    verified: true,
    purpose,
    verificationToken: result.verificationToken,
  });
}
