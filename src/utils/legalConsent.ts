export const LEGAL_CONSENT_STORAGE_KEY = 'fa_legal_consent_v1';
export const CURRENT_POLICY_VERSION = '2027.1';
export const POLICY_EFFECTIVE_DATE_AR = 'يناير 2027';
export const POLICY_EFFECTIVE_DATE_EN = 'January 2027';
export const LEGAL_CONTACT_EMAIL = 'famliyappssupport@gmail.com';

export type ConsentDecision = 'accepted' | 'declined';
export type ConsentStatus = 'unset' | ConsentDecision;

export interface LegalConsentRecord {
  status: ConsentDecision;
  policyVersion: string;
  updatedAt: string;
}

export function parseLegalConsent(raw: string | null | undefined): LegalConsentRecord | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw) as Partial<LegalConsentRecord>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.status !== 'accepted' && parsed.status !== 'declined') return null;
    if (parsed.policyVersion !== CURRENT_POLICY_VERSION) return null;
    if (typeof parsed.updatedAt !== 'string' || Number.isNaN(Date.parse(parsed.updatedAt))) {
      return null;
    }
    return {
      status: parsed.status,
      policyVersion: parsed.policyVersion,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function createLegalConsentRecord(
  status: ConsentDecision,
  now = new Date()
): LegalConsentRecord {
  return {
    status,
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

export function saveLegalConsent(status: ConsentDecision): LegalConsentRecord {
  const record = createLegalConsentRecord(status);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LEGAL_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage quota / restricted mode errors
    }
  }
  return record;
}
