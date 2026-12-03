import { create } from 'zustand';
import { SEED_EXHIBITS, MATRIX_GLITCHES } from '@/lib/catalog';
import { loadPersistedState, savePersistedKey } from '@/lib/idb';
import { p2pManager } from '@/lib/p2p';
import { soundEngine } from '@/lib/audio';
import type {
  AuditDecision,
  ExhibitArtifact,
  GlitchReport,
  PeerInfo,
  RoomNote,
  ViewMode,
  WingType,
} from '@/types/museum';

interface MuseumState {
  // Navigation
  viewMode: ViewMode;
  activeYear: number;
  selectedExhibitId: string | null;
  unlocked2046: boolean;
  exhibits: ExhibitArtifact[];

  // Accessibility & Audio
  lowGpuMode: boolean;
  fallback2D: boolean;
  audioEnabled: boolean;

  // Casino des Époques
  chronoTokens: number;
  winStreak: number;

  // P2P (Trystero)
  localPeerName: string;
  localPeerColor: string;
  peers: Record<string, PeerInfo>;
  sharedNotes: RoomNote[];

  // Data Detective & Matrix Glitches
  simulatedAnomalyId: string | null;
  auditDecisions: AuditDecision[];
  glitchReports: GlitchReport[];

  // Modals
  activeModal:
    | null
    | 'exhibit'
    | 'casino'
    | 'detective'
    | 'glitches'
    | 'curator';

  // Actions
  hydrate: () => Promise<void>;
  jumpToYear: (year: number) => void;
  enterWing: (wing: Exclude<WingType, 'main'>) => void;
  returnToHub: () => void;
  selectExhibit: (id: string | null) => void;
  setActiveModal: (modal: MuseumState['activeModal']) => void;
  toggleLowGpu: () => void;
  toggleFallback2D: () => void;
  toggleAudio: () => void;
  addTokens: (delta: number) => void;
  recordCasinoResult: (won: boolean) => void;
  unlock2046Vip: () => void;
  addCustomExhibit: (exhibit: ExhibitArtifact) => void;
  setPeers: (peers: Record<string, PeerInfo>) => void;
  addRoomNote: (text: string, broadcast?: boolean) => void;
  receiveRemoteNote: (note: RoomNote) => void;
  setSimulatedAnomaly: (id: string | null) => void;
  submitAuditDecision: (decision: AuditDecision) => void;
  reportGlitch: (exhibitId: string, reason: string) => { isCorrect: boolean; reward: number };
}

const COLORS = ['#38BDF8', '#F59E0B', '#A855F7', '#10B981', '#F43F5E'];

export const useMuseumStore = create<MuseumState>((set, get) => ({
  viewMode: 'hub',
  activeYear: 2026,
  selectedExhibitId: null,
  unlocked2046: false,
  exhibits: SEED_EXHIBITS,

  lowGpuMode: false,
  fallback2D: false,
  audioEnabled: false,

  chronoTokens: 100,
  winStreak: 0,

  localPeerName: `Voyageur-${Math.floor(100 + Math.random() * 899)}`,
  localPeerColor: COLORS[Math.floor(Math.random() * COLORS.length)],
  peers: {},
  sharedNotes: [],

  simulatedAnomalyId: null,
  auditDecisions: [],
  glitchReports: [],

  activeModal: null,

  hydrate: async () => {
    const saved = await loadPersistedState();
    set((s) => ({
      unlocked2046: saved.unlocked2046 ?? s.unlocked2046,
      chronoTokens: saved.chronoTokens ?? s.chronoTokens,
      winStreak: saved.winStreak ?? s.winStreak,
      auditDecisions: saved.auditDecisions ?? s.auditDecisions,
      glitchReports: saved.glitchReports ?? s.glitchReports,
      sharedNotes: saved.sharedNotes ?? s.sharedNotes,
      lowGpuMode: saved.lowGpuMode ?? s.lowGpuMode,
      fallback2D: saved.fallback2D ?? s.fallback2D,
    }));
  },

  jumpToYear: (year) => {
    const { fallback2D } = get();
    soundEngine.playWarp();
    if (fallback2D) {
      set({ viewMode: 'chamber', activeYear: year, selectedExhibitId: null });
      return;
    }
    set({ viewMode: 'warping', activeYear: year, selectedExhibitId: null });
    setTimeout(() => {
      set({ viewMode: 'chamber' });
    }, 950);
  },

  enterWing: (wing) => {
    const { fallback2D } = get();
    soundEngine.playWarp();
    const targetMode: ViewMode = wing === 'explorer' ? 'wing-explorer' : 'wing-ocean';
    const targetYear = wing === 'explorer' ? 2018 : 2020;
    if (fallback2D) {
      set({ viewMode: targetMode, activeYear: targetYear, selectedExhibitId: null });
      return;
    }
    set({ viewMode: 'warping', activeYear: targetYear, selectedExhibitId: null });
    setTimeout(() => {
      set({ viewMode: targetMode });
    }, 950);
  },

  returnToHub: () => {
    set({ viewMode: 'hub', selectedExhibitId: null, activeModal: null });
  },

  selectExhibit: (id) => {
    if (id) {
      const hasGlitch = MATRIX_GLITCHES.some((g) => g.exhibitId === id);
      if (hasGlitch) soundEngine.playGlitch();
    }
    set({ selectedExhibitId: id, activeModal: id ? 'exhibit' : null });
  },

  setActiveModal: (modal) => set({ activeModal: modal }),

  toggleLowGpu: () => {
    const next = !get().lowGpuMode;
    set({ lowGpuMode: next });
    void savePersistedKey('LOW_GPU', next);
  },

  toggleFallback2D: () => {
    const next = !get().fallback2D;
    set({ fallback2D: next });
    void savePersistedKey('FALLBACK_2D', next);
  },

  toggleAudio: () => {
    const next = !get().audioEnabled;
    soundEngine.setEnabled(next);
    set({ audioEnabled: next });
  },

  addTokens: (delta) => {
    const next = Math.max(0, get().chronoTokens + delta);
    set({ chronoTokens: next });
    void savePersistedKey('CHRONO_TOKENS', next);
  },

  recordCasinoResult: (won) => {
    const { winStreak, chronoTokens, unlocked2046 } = get();
    const nextStreak = won ? winStreak + 1 : 0;
    const nextTokens = Math.max(0, chronoTokens + (won ? 35 : -10));
    const nowUnlocked = unlocked2046 || nextStreak >= 3;
    if (won) soundEngine.playWin();

    set({
      winStreak: nextStreak,
      chronoTokens: nextTokens,
      unlocked2046: nowUnlocked,
    });
    void savePersistedKey('WIN_STREAK', nextStreak);
    void savePersistedKey('CHRONO_TOKENS', nextTokens);
    void savePersistedKey('UNLOCKED_2046', nowUnlocked);
  },

  unlock2046Vip: () => {
    soundEngine.playWin();
    set({ unlocked2046: true });
    void savePersistedKey('UNLOCKED_2046', true);
  },

  addCustomExhibit: (exhibit) => {
    set((s) => ({ exhibits: [...s.exhibits, exhibit] }));
  },

  setPeers: (peers) => set({ peers }),

  addRoomNote: (text, broadcast = true) => {
    const { localPeerName, viewMode, activeYear, sharedNotes } = get();
    const room = viewMode === 'chamber' ? `year-${activeYear}` : viewMode;
    const note: RoomNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: localPeerName,
      room,
      text: text.trim().slice(0, 200),
      timestamp: Date.now(),
    };
    if (!note.text) return;
    const nextNotes = [note, ...sharedNotes].slice(0, 30);
    set({ sharedNotes: nextNotes });
    void savePersistedKey('ROOM_NOTES', nextNotes);
    if (broadcast) p2pManager.broadcastNote(note);
  },

  receiveRemoteNote: (note) => {
    const { sharedNotes } = get();
    if (sharedNotes.some((n) => n.id === note.id)) return;
    const nextNotes = [note, ...sharedNotes].slice(0, 30);
    set({ sharedNotes: nextNotes });
    void savePersistedKey('ROOM_NOTES', nextNotes);
  },

  setSimulatedAnomaly: (id) => set({ simulatedAnomalyId: id }),

  submitAuditDecision: (decision) => {
    const next = [decision, ...get().auditDecisions];
    set({
      auditDecisions: next,
      simulatedAnomalyId: decision.action === 'accepted-fix' ? null : get().simulatedAnomalyId,
    });
    void savePersistedKey('AUDIT_DECISIONS', next);
  },

  reportGlitch: (exhibitId, reason) => {
    const match = MATRIX_GLITCHES.find((g) => g.exhibitId === exhibitId);
    const alreadyReported = get().glitchReports.some((r) => r.exhibitId === exhibitId && r.isCorrect);
    const isCorrect = Boolean(match);
    const reward = isCorrect && !alreadyReported ? match!.rewardTokens : 0;

    const report: GlitchReport = {
      glitchId: match?.id ?? `unverified-${exhibitId}`,
      exhibitId,
      reason,
      isCorrect,
      timestamp: Date.now(),
    };

    const nextReports = [report, ...get().glitchReports];
    set({ glitchReports: nextReports });
    void savePersistedKey('GLITCH_REPORTS', nextReports);

    if (reward > 0) {
      get().addTokens(reward);
      soundEngine.playWin();
    }

    return { isCorrect, reward };
  },
}));
