import { get, set } from 'idb-keyval';
import type { AuditDecision, GlitchReport, RoomNote } from '@/types/museum';

const KEYS = {
  UNLOCKED_2046: 'cm_unlocked_2046',
  CHRONO_TOKENS: 'cm_chrono_tokens',
  WIN_STREAK: 'cm_win_streak',
  AUDIT_DECISIONS: 'cm_audit_decisions',
  GLITCH_REPORTS: 'cm_glitch_reports',
  ROOM_NOTES: 'cm_room_notes',
  LOW_GPU: 'cm_low_gpu',
  FALLBACK_2D: 'cm_fallback_2d',
  VISITED_YEARS: 'cm_visited_years',
  COLLECTED_EXHIBITS: 'cm_collected_exhibits',
  FAVORITE_EVENTS: 'cm_favorite_events',
  READ_EVENTS: 'cm_read_events',
} as const;

export interface PersistedMuseumState {
  unlocked2046: boolean;
  chronoTokens: number;
  winStreak: number;
  auditDecisions: AuditDecision[];
  glitchReports: GlitchReport[];
  sharedNotes: RoomNote[];
  lowGpuMode: boolean;
  fallback2D: boolean;
  visitedYears: number[];
  collectedExhibitIds: string[];
  favoriteEventIds: string[];
  readEventIds: string[];
}

export async function loadPersistedState(): Promise<Partial<PersistedMuseumState>> {
  if (typeof window === 'undefined') return {};
  try {
    const [
      unlocked2046,
      chronoTokens,
      winStreak,
      auditDecisions,
      glitchReports,
      sharedNotes,
      lowGpuMode,
      fallback2D,
      visitedYears,
      collectedExhibitIds,
      favoriteEventIds,
      readEventIds,
    ] = await Promise.all([
      get<boolean>(KEYS.UNLOCKED_2046),
      get<number>(KEYS.CHRONO_TOKENS),
      get<number>(KEYS.WIN_STREAK),
      get<AuditDecision[]>(KEYS.AUDIT_DECISIONS),
      get<GlitchReport[]>(KEYS.GLITCH_REPORTS),
      get<RoomNote[]>(KEYS.ROOM_NOTES),
      get<boolean>(KEYS.LOW_GPU),
      get<boolean>(KEYS.FALLBACK_2D),
      get<number[]>(KEYS.VISITED_YEARS),
      get<string[]>(KEYS.COLLECTED_EXHIBITS),
      get<string[]>(KEYS.FAVORITE_EVENTS),
      get<string[]>(KEYS.READ_EVENTS),
    ]);

    return {
      ...(unlocked2046 !== undefined && { unlocked2046 }),
      ...(chronoTokens !== undefined && { chronoTokens }),
      ...(winStreak !== undefined && { winStreak }),
      ...(auditDecisions !== undefined && { auditDecisions }),
      ...(glitchReports !== undefined && { glitchReports }),
      ...(sharedNotes !== undefined && { sharedNotes }),
      ...(lowGpuMode !== undefined && { lowGpuMode }),
      ...(fallback2D !== undefined && { fallback2D }),
      ...(visitedYears !== undefined && { visitedYears }),
      ...(collectedExhibitIds !== undefined && { collectedExhibitIds }),
      ...(favoriteEventIds !== undefined && { favoriteEventIds }),
      ...(readEventIds !== undefined && { readEventIds }),
    };
  } catch {
    return {};
  }
}

export async function savePersistedKey<K extends keyof typeof KEYS>(
  key: K,
  value: unknown
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await set(KEYS[key], value);
  } catch {
    // Ignore IndexedDB quota/private mode errors gracefully
  }
}
