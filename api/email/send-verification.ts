import type { IncomingMessage, ServerResponse } from 'node:http';
import { getEmailProviderStatus, sendTransactionalEmail } from '../../src/server/emailService';
import {
  checkVerificationRateLimit,
  createChallengeToken,
  generateVerificationCode,
  isValidEmailAddress,
  normalizeEmail,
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
    sendJson(res, status, { error: 'Invalid request body.' });
    return;
  }

  const email = normalizeEmail(body?.email);
  const purpose: VerificationPurpose = body?.purpose === 'support' ? 'support' : 'subscribe';
  const isAr = body?.lang !== 'en';

  if (!isValidEmailAddress(email)) {
    sendJson(res, 400, {
      error: isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.',
    });
    return;
  }

  const clientIp = getClientIp(req);
  const ipLimit = checkVerificationRateLimit(`ip:${clientIp}`, 12, 10 * 60_000);
  const emailLimit = checkVerificationRateLimit(`email:${email}:${purpose}`, 5, 10 * 60_000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    const retryAfterSec = Math.max(ipLimit.retryAfterSec, emailLimit.retryAfterSec);
    res.setHeader('Retry-After', String(retryAfterSec));
    sendJson(res, 429, {
      error: isAr
        ? `تم تجاوز الحد المسموح للطلبات. حاول مجدداً بعد ${retryAfterSec} ثانية.`
        : `Too many verification requests. Please retry in ${retryAfterSec}s.`,
    });
    return;
  }

  const providerStatus = getEmailProviderStatus();
  if (!providerStatus.configured) {
    sendJson(res, 503, {
      configured: false,
      delivered: false,
      provider: 'unconfigured',
      status: 'not_configured',
      error: isAr
        ? 'خدمة إرسال البريد غير مفعّلة على الخادم بعد. أضف RESEND_API_KEY و EMAIL_FROM في متغيرات البيئة.'
        : 'Email delivery provider is not configured on this server. Set RESEND_API_KEY and EMAIL_FROM in environment variables.',
    });
    return;
  }

  const code = generateVerificationCode();
  const { challengeToken, expiresAt } = createChallengeToken(email, code, purpose, 600);
  const subject =
    purpose === 'support'
      ? isAr
        ? 'رمز تأكيد بريدك للدعم الفني — Family Apps'
        : 'Family Apps Support Email Verification Code'
      : isAr
        ? 'رمز تأكيد الاشتراك البريدي — Family Apps'
        : 'Family Apps Subscription Verification Code';

  const text = isAr
    ? `رمز التحقق الخاص بك هو: ${code}\nصالح لمدة 10 دقائق فقط. إذا لم تطلب هذا الرمز يمكنك تجاهل الرسالة.`
    : `Your verification code is: ${code}\nThis code expires in 10 minutes. If you did not request it, you can safely ignore this email.`;

  const sendResult = await sendTransactionalEmail({ to: email, subject, text });
  if (!sendResult.delivered) {
    sendJson(res, 502, {
      configured: sendResult.configured,
      delivered: false,
      provider: sendResult.provider,
      status: sendResult.status,
      error: sendResult.error || 'Failed to deliver verification email.',
    });
    return;
  }

  sendJson(res, 200, {
    configured: true,
    delivered: true,
    provider: sendResult.provider,
    status: 'delivered',
    challengeToken,
    expiresAt,
  });
}
