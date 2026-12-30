import { isBlockedAdUrl } from '../data/familySafeAds';
import type { ContactFormInput } from '../types/ecosystem';

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<'name' | 'email' | 'message', 'nameRequired' | 'emailInvalid' | 'messageRequired'>>;
  sanitized: ContactFormInput;
}

export function sanitizePlainText(value: string): string {
  return value
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const sanitizedName = sanitizePlainText(input.name);
  const sanitizedEmail = input.email.trim().toLowerCase();
  const sanitizedMessage = sanitizePlainText(input.message);

  const errors: ContactValidationResult['errors'] = {};

  if (sanitizedName.length < 2) {
    errors.name = 'nameRequired';
  }

  if (!EMAIL_PATTERN.test(sanitizedEmail)) {
    errors.email = 'emailInvalid';
  }

  if (sanitizedMessage.length < 10) {
    errors.message = 'messageRequired';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: sanitizedName,
      email: sanitizedEmail,
      topic: input.topic,
      message: sanitizedMessage,
    },
  };
}

export function isSafeExternalUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Reject any unregulated ad network, popunder, gambling, betting, or adult URLs
  if (isBlockedAdUrl(trimmed)) {
    return false;
  }

  // Allow safe relative root paths (but not protocol-relative //)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

