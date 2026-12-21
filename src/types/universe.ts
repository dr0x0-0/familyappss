import type { AppCategory, ApplicationItem, LocalizedText } from './ecosystem';

export type UniverseVisualState =
  | 'exploration'
  | 'focus'
  | 'discovery'
  | 'overview'
  | 'reduced';

export type UniverseDiscoveryMode =
  | 'free'
  | 'tour'
  | 'featured'
  | 'updated'
  | 'available'
  | 'upcoming';

export type RelationshipKind =
  | 'shared_audience'
  | 'complementary_purpose'
  | 'shared_category'
  | 'shared_ecosystem';

export interface UniverseNodeLayout {
  appId: string;
  app: ApplicationItem;
  /** Coordinates in percentage (0..100) relative to interactive Universe stage */
  x: number;
  y: number;
  angleDeg: number;
  orbitRing: 1 | 2;
  shortLabel: LocalizedText;
  flavor: StorytellingFlavor;
}

export interface ProductRelationship {
  id: string;
  fromId: string;
  toId: string;
  kind: RelationshipKind;
  reason: LocalizedText;
}

export type StorytellingFlavor =
  | 'serene'
  | 'encouraging'
  | 'practical'
  | 'playful'
  | 'technical'
  | 'private'
  | 'editorial'
  | 'educational';

export type TheaterSceneKey =
  | 'identity'
  | 'purpose'
  | 'experience'
  | 'features'
  | 'demo'
  | 'availability'
  | 'action';

export interface TheaterSceneSpec {
  index: number;
  key: TheaterSceneKey;
  kicker: LocalizedText;
  headline: LocalizedText;
  body: LocalizedText;
}

export interface ProductTheaterProfile {
  flavor: StorytellingFlavor;
  motionMood: LocalizedText;
  pacingLabel: LocalizedText;
  ambientChordHz: [number, number, number];
  scenes: TheaterSceneSpec[];
}

export interface TimelineMilestone {
  id: string;
  dateLabel: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  stage: 'founded' | 'design' | 'active' | 'planned';
  verifiedFact: boolean;
}

export interface GuidedTourStep {
  id: string;
  focusAppId: string | null;
  showRelationships?: boolean;
  visualState: UniverseVisualState;
  title: LocalizedText;
  body: LocalizedText;
}

export interface UniverseFilterState {
  query: string;
  discoveryMode: UniverseDiscoveryMode;
  category: AppCategory | 'all';
}
