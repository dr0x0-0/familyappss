import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  generateTicketId,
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
    body = await readJsonBody(req, 32 * 1024);
  } catch (err) {
    const status = (err as Error & { statusCode?: number }).statusCode === 413 ? 413 : 400;
    sendJson(res, status, { error: 'Invalid request body.' });
    return;
  }

  const email = normalizeEmail(body?.email);
  const token = typeof body?.verificationToken === 'string' ? body.verificationToken.trim() : '';
  const senderName = typeof body?.senderName === 'string' ? body.senderName.trim().slice(0, 100) : '';
  const appSlug = typeof body?.appSlug === 'string' ? body.appSlug.trim().slice(0, 80) : '';
  const subject = typeof body?.subject === 'string' ? body.subject.trim().slice(0, 160) : '';
  const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 2000) : '';

  if (!isValidEmailAddress(email)) {
    sendJson(res, 400, { error: 'Invalid email address.' });
    return;
  }
  if (!token || !verifyOwnershipToken(token, email, 'support')) {
    sendJson(res, 403, { error: 'Email verification is required before creating a support ticket.' });
    return;
  }
  if (senderName.length < 2 || subject.length < 3 || message.length < 10) {
    sendJson(res, 400, { error: 'Please complete sender name, subject, and message fields.' });
    return;
  }

  const ticketCode = generateTicketId();
  sendJson(res, 201, {
    ticketCode,
    email,
    senderName,
    appSlug,
    subject,
    message,
    emailVerified: true,
    status: 'new',
  });
}
