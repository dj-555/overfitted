import { z } from 'zod';

export type WingType = 'main' | 'explorer' | 'ocean';
export type EraId = 'digital-dawn' | 'acceleration' | 'speculative-horizon';
export type ArtifactShape = 'icosahedron' | 'torusKnot' | 'octahedron' | 'helix' | 'prism';
export type GlitchType = 'anachronism' | 'inverted-blueprint' | 'curator-contradiction';
export type ViewMode = 'hub' | 'warping' | 'chamber' | 'wing-explorer' | 'wing-ocean';

export interface ExhibitArtifact {
  id: string;
  year: number;
  wing: WingType;
  era: EraId;
  title: string;
  subtitle: string;
  summary: string;
  impactScore: number;
  eraMultiplier: number;
  shape: ArtifactShape;
  accentColor: string;
  vipLocked?: boolean;
  tags: string[];
  glitchId?: string;
}

export interface YearChamberMeta {
  year: number;
  era: EraId;
  title: string;
  tagline: string;
  accentColor: string;
  isMilestone: boolean;
  vipLocked: boolean;
}

export interface MatrixGlitch {
  id: string;
  exhibitId: string;
  year: number;
  type: GlitchType;
  visualCue: string;
  clueText: string;
  expectedReason: string;
  rewardTokens: number;
}

export interface CasinoCard {
  id: string;
  year: number;
  wing: WingType;
  title: string;
  pitch: string;
  isRealInvention: boolean;
  revealExplanation: string;
}

export interface DetectiveAnomaly {
  id: string;
  label: string;
  description: string;
  affectedExhibitId: string;
  corruptedImpactScore: number;
  isDuplicate: boolean;
  expectedFixLabel: string;
}

export interface AuditDecision {
  anomalyId: string;
  action: 'accepted-fix' | 'flagged';
  reason: string;
  timestamp: number;
}

export interface GlitchReport {
  glitchId: string;
  exhibitId: string;
  reason: string;
  isCorrect: boolean;
  timestamp: number;
}

export interface PeerInfo {
  id: string;
  name: string;
  color: string;
  room: string;
  lastSeen: number;
}

export type RoomNote = {
  id: string;
  author: string;
  room: string;
  text: string;
  timestamp: number;
};

export const ProposeExhibitSchema = z.object({
  year: z.number().int().min(2006).max(2046),
  wing: z.enum(['main', 'explorer', 'ocean']),
  title: z.string().trim().min(3).max(80),
  summary: z.string().trim().min(15).max(400),
  confirmSubmission: z.boolean(),
});

export type ProposeExhibitInput = z.infer<typeof ProposeExhibitSchema>;
