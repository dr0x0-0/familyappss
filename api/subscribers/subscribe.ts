import type { IncomingMessage, ServerResponse } from 'node:http';
import { getEmailProviderStatus } from '../../src/server/emailService';
import {
  isValidEmailAddress,
  normalizeEmail,
  verifyOwnershipToken,
} from '../../src/server/emailVerification';
import { readJsonBody, sendJson } from '../_shared';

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
    sendJson(res, status, { error: 'Invalid request body.' });
    return;
  }

  const email = normalizeEmail(body?.email);
  if (!isValidEmailAddress(email)) {
    sendJson(res, 400, { error: 'Invalid email address.' });
    return;
  }

  const token = typeof body?.verificationToken === 'string' ? body.verificationToken.trim() : '';
  const verified = token ? verifyOwnershipToken(token, email, 'subscribe') : false;
  const providerStatus = getEmailProviderStatus();

  sendJson(res, 200, {
    email,
    status: verified ? 'verified' : 'pending',
    verified,
    emailProviderConfigured: providerStatus.configured,
  });
}
