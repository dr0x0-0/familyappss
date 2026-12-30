export const LEGAL_CONSENT_STORAGE_KEY = 'fa_legal_consent_v2';
export const VISITOR_ID_STORAGE_KEY = 'fa_visitor_uid_v1';
export const CURRENT_POLICY_VERSION = '2027.2';
export const POLICY_EFFECTIVE_DATE_AR = 'يناير 2027';
export const POLICY_EFFECTIVE_DATE_EN = 'January 2027';
export const LEGAL_CONTACT_EMAIL = 'famliyappssupport@gmail.com';

export type ConsentDecision = 'accepted_all' | 'rejected_optional' | 'custom';
export type ConsentStatus = 'unset' | ConsentDecision;

export interface ConsentCategories {
  /** Strictly necessary storage for language, theme polarity, and security. Always true. */
  necessary: true;
  /** Pseudonymous visit, page view, app view, and download counts. */
  analytics: boolean;
  /** Clean family-safe partner / retail recommendation preferences. */
  marketing: boolean;
  /** Optional saved UI preferences and returning-visitor personalization. */
  preferences: boolean;
}

export interface LegalConsentRecord {
  status: ConsentDecision;
  categories: ConsentCategories;
  policyVersion: string;
  updatedAt: string;
}

export const DEFAULT_REJECTED_CATEGORIES: ConsentCategories = {
  necessary: true,
  analytics: false,
  marketing: false,
  preferences: false,
};

export const DEFAULT_ACCEPTED_CATEGORIES: ConsentCategories = {
  necessary: true,
  analytics: true,
  marketing: true,
  preferences: true,
};

export function normalizeConsentCategories(
  decision: ConsentDecision,
  custom?: Partial<ConsentCategories>
): ConsentCategories {
  if (decision === 'accepted_all') {
    return { ...DEFAULT_ACCEPTED_CATEGORIES };
  }
  if (decision === 'rejected_optional') {
    return { ...DEFAULT_REJECTED_CATEGORIES };
  }
  return {
    necessary: true,
    analytics: Boolean(custom?.analytics),
    marketing: Boolean(custom?.marketing),
    preferences: Boolean(custom?.preferences),
  };
}

export function hasAnalyticsConsent(categories: ConsentCategories | null | undefined): boolean {
  return Boolean(categories?.analytics);
}

export function hasPreferencesConsent(categories: ConsentCategories | null | undefined): boolean {
  return Boolean(categories?.preferences);
}

export function hasMarketingConsent(categories: ConsentCategories | null | undefined): boolean {
  return Boolean(categories?.marketing);
}

export function parseLegalConsent(raw: string | null | undefined): LegalConsentRecord | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.policyVersion !== CURRENT_POLICY_VERSION) return null;
    if (typeof parsed.updatedAt !== 'string' || Number.isNaN(Date.parse(parsed.updatedAt))) {
      return null;
    }

    const rawStatus = parsed.status;
    let status: ConsentDecision | null = null;
    if (
      rawStatus === 'accepted_all' ||
      rawStatus === 'rejected_optional' ||
      rawStatus === 'custom'
    ) {
      status = rawStatus;
    } else if (rawStatus === 'accepted') {
      status = 'accepted_all';
    } else if (rawStatus === 'declined') {
      status = 'rejected_optional';
    }
    if (!status) return null;

    const rawCats = parsed.categories as Partial<ConsentCategories> | undefined;
    const categories = normalizeConsentCategories(status, rawCats);

    return {
      status,
      categories,
      policyVersion: CURRENT_POLICY_VERSION,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function createLegalConsentRecord(
  status: ConsentDecision,
  customCategories?: Partial<ConsentCategories>,
  now = new Date()
): LegalConsentRecord {
  return {
    status,
    categories: normalizeConsentCategories(status, customCategories),
    policyVersion: CURRENT_POLICY_VERSION,
    updatedAt: now.toISOString(),
  };
}

export function readStoredLegalConsent(): LegalConsentRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    return parseLegalConsent(window.localStorage.getItem(LEGAL_CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveLegalConsent(
  status: ConsentDecision,
  customCategories?: Partial<ConsentCategories>
): LegalConsentRecord {
  const record = createLegalConsentRecord(status, customCategories);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LEGAL_CONSENT_STORAGE_KEY, JSON.stringify(record));
      // Clear pseudonymous visitor ID immediately if user revokes both analytics & optional preferences
      if (!record.categories.analytics && !record.categories.preferences) {
        window.localStorage.removeItem(VISITOR_ID_STORAGE_KEY);
      }
    } catch {
      // ignore storage quota / restricted mode errors
    }
  }
  return record;
}

function generatePseudonymousId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `v_${crypto.randomUUID()}`;
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `v_${hex}`;
}

export function isValidVisitorId(value: string | null | undefined): value is string {
  if (!value || typeof value !== 'string') return false;
  return /^v_[a-f0-9-]{20,48}$/i.test(value);
}

/**
 * Creates or returns a random pseudonymous visitor identifier ONLY when the user
 * has explicitly consented to Analytics or Optional Preferences. Never uses email or PII.
 */
export function getOrCreateConsentedVisitorId(
  categories: ConsentCategories | null | undefined
): string | null {
  if (typeof window === 'undefined') return null;
  if (!categories || (!categories.analytics && !categories.preferences)) {
    return null;
  }
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY);
    if (isValidVisitorId(existing)) {
      return existing;
    }
    const created = generatePseudonymousId();
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return null;
  }
}
