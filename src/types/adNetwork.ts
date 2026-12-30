export type AdProviderId = 'adsterra' | 'none';

export type AdUnitFormat = 'banner' | 'native_banner';

export type AdUnitPosition = 'top' | 'mid' | 'bottom';

export type BoostCpmSelfReportedStatus =
  | 'unknown'
  | 'disabled_reported'
  | 'enabled_reported';

export interface AdUnitConfig {
  id: string;
  label: string;
  provider: 'adsterra';
  /** Genuine placement/zone ID from Adsterra Publisher Dashboard (optional if script only). */
  placementId: string;
  /** Genuine zone key from Adsterra atOptions.key or native script filename hash. */
  zoneKey: string;
  /** Validated HTTPS Adsterra display script URL (never popunder/smartlink/redirect). */
  scriptUrl: string;
  /** For native banner placements: container element ID (e.g., container-abc123). */
  containerId: string;
  /** Banner dimensions (e.g., 728x90, 300x250, 320x50). 0 for responsive native banner. */
  width: number;
  height: number;
  format: AdUnitFormat;
  position: AdUnitPosition;
  enabled: boolean;
  notes: string;
}

export interface AdAffiliateLinkConfig {
  id: string;
  labelAr: string;
  labelEn: string;
  /** Approved affiliate program name (e.g., Amazon Associates) — never fabricate partnerships. */
  programName: string;
  url: string;
  disclosureAr: string;
  disclosureEn: string;
  position: AdUnitPosition;
  enabled: boolean;
}

/**
 * Public-safe ad network configuration stored in Firestore at /ad_network_config/live.
 * NEVER store API keys, tokens, or secrets here.
 */
export interface AdNetworkConfigDoc {
  id: 'live';
  globalEnabled: boolean;
  provider: AdProviderId;
  /** Gate external network ad scripts behind explicit visitor marketing consent. */
  requireMarketingConsent: boolean;
  /** Local code-level guardrail: never inject popunder, social-bar, or button-hijack scripts. */
  blockIntrusiveFormatsLocally: boolean;
  /** Self-reported Adsterra website category (cannot be read/set via Adsterra Publisher API). */
  websiteCategoryNote: string;
  /** Self-reported BOOST CPM status (cannot be read/set via Adsterra Publisher API). */
  boostCpmStatus: BoostCpmSelfReportedStatus;
  /** Genuine Adsterra display/native placements configured by the owner. */
  units: AdUnitConfig[];
  /** Optional approved & explicitly disclosed affiliate links. Empty by default. */
  affiliateLinks: AdAffiliateLinkConfig[];
  updatedBy: string;
  updatedAtMs: number;
}

export interface AdNetworkApiLimitation {
  id: string;
  labelEn: string;
  labelAr: string;
  enforcedWhere: 'local_code' | 'dashboard_or_support_only';
  detailEn: string;
  detailAr: string;
}

export interface AdNetworkApiStatus {
  configured: boolean;
  provider: AdProviderId | 'unconfigured';
  apiKeyPresent: boolean;
  baseUrl: string;
  limitations: AdNetworkApiLimitation[];
}

export interface AdNetworkDomain {
  id: number;
  title: string;
}

export interface AdNetworkPlacement {
  id: number;
  domain_id: number;
  title: string;
}

export interface AdStatsRow {
  date?: string;
  placement?: number;
  domain?: number;
  country?: string;
  impressions: number;
  clicks: number;
  ctr: number;
  cpm: number;
  revenue: number;
}

export interface AdStatsSummary {
  impressions: number;
  clicks: number;
  ctr: number;
  cpm: number;
  revenue: number;
}

export interface AdStatsResponse {
  configured: boolean;
  provider: AdProviderId | 'unconfigured';
  startDate: string;
  finishDate: string;
  groupBy: string;
  rows: AdStatsRow[];
  summary: AdStatsSummary;
  note?: string;
}
