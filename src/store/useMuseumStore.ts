import { create } from 'zustand';
import {
  SEED_EXHIBITS,
  MATRIX_GLITCHES,
  getExhibitsForYear,
  getInstantKnowledge,
} from '@/lib/catalog';
import { getHistoryEventById, getHistoryEventsForYear } from '@/lib/history';
import { loadPersistedState, savePersistedKey } from '@/lib/idb';
import { p2pManager, type BluffChallengePayload } from '@/lib/p2p';
import { soundEngine } from '@/lib/audio';
import { narratorEngine } from '@/lib/narrator';
import type { EnrichedMedia, KnowledgePayload } from '@/types/knowledge';
import type {
  AuditDecision,
  ExhibitArtifact,
  FocusedPlanet,
  GlitchReport,
  PeerInfo,
  RoomNote,
  ViewMode,
  WingType,
} from '@/types/museum';

const clientKnowledgeCache = new Map<string, KnowledgePayload>();

export interface HologramProjectionData {
  id: string;
  year: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl?: string;
  sourceName: string;
  sourceUrl?: string;
  exhibitId?: string;
}

interface MuseumState {
  // Navigation & Cosmic Galaxy Focus
  viewMode: ViewMode;
  plungeTarget: 'chamber' | 'wing-explorer' | 'wing-ocean';
  transitionFlash: boolean;
  focusedPlanet: FocusedPlanet;
  activeYear: number;
  selectedExhibitId: string | null;
  selectedWallMedia: EnrichedMedia | null;
  activeHologram: HologramProjectionData | null;
  nearbyExhibitId: string | null;
  teleportSpot: [number, number, number] | null;
  unlocked2046: boolean;
  exhibits: ExhibitArtifact[];

  // Passeport Temporel & Favoris Chronique
  visitedYears: number[];
  collectedExhibitIds: string[];
  favoriteEventIds: string[];
  readEventIds: string[];
  activeHistorySlot: 1 | 2 | 3 | null;

  // Live Multi-API Knowledge & Audio Guide
  activeKnowledge: KnowledgePayload | null;
  loadingKnowledge: boolean;
  autoNarrate: boolean;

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
  incomingBluff: BluffChallengePayload | null;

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
    | 'curator'
    | 'passeport';

  // Actions
  hydrate: () => Promise<void>;
  focusPlanet: (planet: FocusedPlanet) => void;
  jumpToYear: (year: number) => void;
  enterWing: (wing: Exclude<WingType, 'main'>) => void;
  enterCasino3D: () => void;
  returnToHub: () => void;
  selectExhibit: (id: string | null) => void;
  openExhibitDetailsModal: (id: string) => void;
  openWallMediaDetailsModal: (media: EnrichedMedia) => void;
  selectWallMedia: (media: EnrichedMedia | null) => void;
  projectHologram: (data: HologramProjectionData | null) => void;
  setNearbyExhibitId: (id: string | null) => void;
  teleportToSpot: (spot: [number, number, number] | null) => void;
  collectExhibit: (id: string) => boolean;
  toggleFavoriteEvent: (id: string) => void;
  markEventRead: (id: string) => void;
  inspectHistorySlot: (slot: 1 | 2 | 3) => void;
  fetchKnowledge: (year: number, wing: WingType) => Promise<void>;
  toggleAutoNarrate: () => void;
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
  sendP2PBluffChallenge: (card: {
    id: string;
    title: string;
    pitch: string;
    year: number;
    isRealInvention: boolean;
  }) => void;
  receiveP2PBluff: (bluff: BluffChallengePayload) => void;
  answerP2PBluff: (guessReal: boolean) => boolean;
  setSimulatedAnomaly: (id: string | null) => void;
  submitAuditDecision: (decision: AuditDecision) => void;
  reportGlitch: (exhibitId: string, reason: string) => { isCorrect: boolean; reward: number };
}

const COLORS = ['#38BDF8', '#F59E0B', '#A855F7', '#10B981', '#F43F5E'];

export const useMuseumStore = create<MuseumState>((set, get) => ({
  viewMode: 'hub',
  plungeTarget: 'chamber',
  transitionFlash: false,
  focusedPlanet: null,
  activeYear: 2026,
  selectedExhibitId: null,
  selectedWallMedia: null,
  activeHologram: null,
  nearbyExhibitId: null,
  teleportSpot: null,
  unlocked2046: false,
  exhibits: SEED_EXHIBITS,

  visitedYears: [2026],
  collectedExhibitIds: [],
  favoriteEventIds: [],
  readEventIds: [],
  activeHistorySlot: null,

  activeKnowledge: getInstantKnowledge(2026, 'main'),
  loadingKnowledge: false,
  autoNarrate: false,

  lowGpuMode: false,
  fallback2D: false,
  audioEnabled: true,

  chronoTokens: 100,
  winStreak: 0,

  localPeerName: `Voyageur-${Math.floor(100 + Math.random() * 899)}`,
  localPeerColor: COLORS[Math.floor(Math.random() * COLORS.length)],
  peers: {},
  sharedNotes: [],
  incomingBluff: null,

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
      visitedYears: saved.visitedYears ?? s.visitedYears,
      collectedExhibitIds: saved.collectedExhibitIds ?? s.collectedExhibitIds,
      favoriteEventIds: saved.favoriteEventIds ?? s.favoriteEventIds,
      readEventIds: saved.readEventIds ?? s.readEventIds,
    }));

    // Merge live MongoDB Atlas MCP-proposed exhibits if any exist
    try {
      const res = await fetch('/api/exhibits');
      if (res.ok) {
        const data = (await res.json()) as { exhibits?: ExhibitArtifact[] };
        if (data.exhibits && data.exhibits.length > 0) {
          set((s) => {
            const existingIds = new Set(s.exhibits.map((e) => e.id));
            const fresh = data.exhibits!.filter((e) => !existingIds.has(e.id));
            return { exhibits: [...s.exhibits, ...fresh] };
          });
        }
      }
    } catch {
      // Offline / static mode safe
    }

    void get().fetchKnowledge(get().activeYear, 'main');
  },

  focusPlanet: (planet) => {
    soundEngine.playChip();
    if (!planet) {
      set({ focusedPlanet: null });
      return;
    }
    if (planet.kind === 'year') {
      set({ focusedPlanet: planet, activeYear: planet.year });
      void get().fetchKnowledge(planet.year, 'main');
    } else {
      const yr = planet.wing === 'explorer' ? 2018 : 2020;
      set({ focusedPlanet: planet, activeYear: yr });
      void get().fetchKnowledge(yr, planet.wing);
    }
  },

  jumpToYear: (year) => {
    const { fallback2D, visitedYears } = get();
    soundEngine.playWarp();
    narratorEngine.stop();

    const nextVisited = visitedYears.includes(year) ? visitedYears : [...visitedYears, year];
    void savePersistedKey('VISITED_YEARS', nextVisited);
    void get().fetchKnowledge(year, 'main');

    if (fallback2D) {
      set({
        viewMode: 'chamber',
        activeYear: year,
        focusedPlanet: null,
        selectedExhibitId: null,
        selectedWallMedia: null,
        nearbyExhibitId: null,
        activeModal: null,
        visitedYears: nextVisited,
      });
      return;
    }

    // Readable, silky-smooth 3-beat journey: Earth -> Gargantua Golden Horizon -> Inside Sunlit Museum
    set({
      viewMode: 'plunging',
      plungeTarget: 'chamber',
      transitionFlash: false,
      activeYear: year,
      focusedPlanet: null,
      selectedExhibitId: null,
      selectedWallMedia: null,
      activeHologram: null,
      nearbyExhibitId: null,
      activeModal: null,
      visitedYears: nextVisited,
    });
    setTimeout(() => {
      if (get().viewMode === 'plunging') set({ transitionFlash: true });
    }, 1080);
    setTimeout(() => {
      if (get().viewMode === 'plunging') set({ viewMode: 'chamber' });
    }, 1520);
    setTimeout(() => {
      set({ transitionFlash: false });
    }, 2050);
  },

  enterWing: (wing) => {
    const { fallback2D, visitedYears } = get();
    soundEngine.playWarp();
    narratorEngine.stop();
    const targetMode = wing === 'explorer' ? 'wing-explorer' : 'wing-ocean';
    const targetYear = wing === 'explorer' ? 2018 : 2020;
    const nextVisited = visitedYears.includes(targetYear)
      ? visitedYears
      : [...visitedYears, targetYear];
    void savePersistedKey('VISITED_YEARS', nextVisited);
    void get().fetchKnowledge(targetYear, wing);

    if (fallback2D) {
      set({
        viewMode: targetMode,
        activeYear: targetYear,
        focusedPlanet: null,
        selectedExhibitId: null,
        selectedWallMedia: null,
        activeHologram: null,
        nearbyExhibitId: null,
        activeModal: null,
        visitedYears: nextVisited,
      });
      return;
    }

    set({
      viewMode: 'plunging',
      plungeTarget: targetMode,
      transitionFlash: false,
      activeYear: targetYear,
      focusedPlanet: null,
      selectedExhibitId: null,
      selectedWallMedia: null,
      activeHologram: null,
      nearbyExhibitId: null,
      activeModal: null,
      visitedYears: nextVisited,
    });
    setTimeout(() => {
      if (get().viewMode === 'plunging') set({ transitionFlash: true });
    }, 1080);
    setTimeout(() => {
      if (get().viewMode === 'plunging') set({ viewMode: targetMode });
    }, 1520);
    setTimeout(() => {
      set({ transitionFlash: false });
    }, 2050);
  },

  enterCasino3D: () => {
    const { fallback2D } = get();
    soundEngine.playChip();
    narratorEngine.stop();
    if (fallback2D) {
      set({ activeModal: 'casino' });
      return;
    }
    set({
      viewMode: 'casino-3d',
      transitionFlash: false,
      focusedPlanet: null,
      selectedExhibitId: null,
      selectedWallMedia: null,
      activeHologram: null,
      nearbyExhibitId: null,
      activeModal: null,
    });
  },

  returnToHub: () => {
    soundEngine.playChip();
    narratorEngine.stop();
    set({
      viewMode: 'hub',
      transitionFlash: false,
      focusedPlanet: null,
      selectedExhibitId: null,
      selectedWallMedia: null,
      activeHologram: null,
      nearbyExhibitId: null,
      activeModal: null,
    });
  },

  selectExhibit: (id) => {
    if (!id) {
      set({ selectedExhibitId: null, activeModal: null });
      return;
    }
    const hasGlitch = MATRIX_GLITCHES.some((g) => g.exhibitId === id);
    if (hasGlitch) soundEngine.playGlitch();
    get().collectExhibit(id);

    const { viewMode, fallback2D, activeYear, exhibits, activeKnowledge, unlocked2046 } = get();
    const isWalkable3D =
      !fallback2D &&
      (viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean');

    const allPool = [...exhibits, ...getExhibitsForYear(activeYear, exhibits)];
    const ex = allPool.find((e) => e.id === id);

    // If inside the 3D Museum (and not VIP-locked), project MCU/DC 3D Hologram + auto-speak narrator voice!
    if (isWalkable3D && ex && !(ex.vipLocked && !unlocked2046)) {
      const hist =
        ex.wing === 'main'
          ? (getHistoryEventById(ex.id) ?? getHistoryEventsForYear(ex.year)[0])
          : getHistoryEventById(ex.id);
      const leadImg = activeKnowledge?.media?.[0];
      const holo: HologramProjectionData = {
        id: ex.id,
        year: ex.year,
        title: ex.title,
        subtitle: ex.subtitle,
        description: hist ? hist.narration : ex.summary,
        imageUrl: ex.imageUrl ?? hist?.image?.url ?? leadImg?.imageUrl,
        sourceName: ex.sourceName ?? hist?.image?.credit ?? leadImg?.sourceName ?? 'NASA',
        sourceUrl: ex.sourceUrl ?? hist?.image?.sourceUrl ?? leadImg?.sourceUrl,
        exhibitId: ex.id,
      };
      get().markEventRead(ex.id);
      set({ activeHistorySlot: hist?.slot ?? null });
      get().projectHologram(holo);
      return;
    }

    get().markEventRead(id);
    set({ selectedExhibitId: id, selectedWallMedia: null, activeModal: 'exhibit' });
  },

  openExhibitDetailsModal: (id) => {
    set({ selectedExhibitId: id, activeModal: 'exhibit' });
  },

  openWallMediaDetailsModal: (media) => {
    set({ selectedWallMedia: media });
  },

  selectWallMedia: (media) => {
    soundEngine.playChip();
    if (!media) {
      set({ selectedWallMedia: null });
      return;
    }
    const { viewMode, fallback2D } = get();
    const isWalkable3D =
      !fallback2D &&
      (viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean');

    if (isWalkable3D) {
      const hist = getHistoryEventById(media.id);
      get().markEventRead(media.id);
      set({ activeHistorySlot: hist?.slot ?? null });
      get().projectHologram({
        id: media.id,
        year: media.year,
        title: media.title,
        subtitle: hist ? hist.hook : `Archive Murale · ${media.sourceName}`,
        description: hist ? hist.narration : media.description,
        imageUrl: media.imageUrl,
        sourceName: hist?.image?.credit ?? media.sourceName,
        sourceUrl: hist?.image?.sourceUrl ?? media.sourceUrl,
        exhibitId: hist?.id,
      });
      return;
    }

    set({ selectedWallMedia: media });
    void narratorEngine.narrateYearOrExhibit({
      year: media.year,
      title: media.title,
      summary: media.description,
    });
  },

  projectHologram: (data) => {
    soundEngine.playChip();
    if (!data) {
      narratorEngine.stop();
      set({ activeHologram: null });
      return;
    }
    set({ activeHologram: data, teleportSpot: [0, 0, -0.2] });
    // Always speak description aloud when projecting an exhibit in the 3D Museum!
    void narratorEngine.narrateYearOrExhibit({
      year: data.year,
      title: data.title,
      summary: data.description,
      aiSynthesis: get().activeKnowledge?.aiSynthesis,
    });
  },

  toggleAutoNarrate: () => {
    const next = !get().autoNarrate;
    narratorEngine.setAutoEnabled(next);
    if (!next) narratorEngine.stop();
    set({ autoNarrate: next });
  },

  setNearbyExhibitId: (id) => {
    if (get().nearbyExhibitId !== id) {
      set({ nearbyExhibitId: id });
    }
  },

  teleportToSpot: (spot) => {
    if (spot) soundEngine.playChip();
    set({ teleportSpot: spot });
  },

  collectExhibit: (id) => {
    const { collectedExhibitIds } = get();
    if (collectedExhibitIds.includes(id)) return false;
    const next = [...collectedExhibitIds, id];
    set({ collectedExhibitIds: next });
    void savePersistedKey('COLLECTED_EXHIBITS', next);
    get().addTokens(10);
    soundEngine.playChip();
    return true;
  },

  toggleFavoriteEvent: (id) => {
    const { favoriteEventIds } = get();
    const next = favoriteEventIds.includes(id)
      ? favoriteEventIds.filter((x) => x !== id)
      : [...favoriteEventIds, id];
    set({ favoriteEventIds: next });
    void savePersistedKey('FAVORITE_EVENTS', next);
  },

  markEventRead: (id) => {
    const { readEventIds } = get();
    if (readEventIds.includes(id)) return;
    const next = [...readEventIds, id];
    set({ readEventIds: next });
    void savePersistedKey('READ_EVENTS', next);
  },

  inspectHistorySlot: (slot) => {
    const { activeYear } = get();
    const events = getHistoryEventsForYear(activeYear);
    const ev = events.find((e) => e.slot === slot) ?? events[0];
    if (!ev) return;
    const wallZ = [6.4, 0.0, -6.4][slot - 1] ?? 0;
    get().markEventRead(ev.id);
    set({ activeHistorySlot: slot, teleportSpot: [-5.2, 0, wallZ] });
    get().projectHologram({
      id: ev.id,
      year: ev.year,
      title: ev.title,
      subtitle: ev.hook,
      description: ev.narration,
      imageUrl: ev.image?.url,
      sourceName: ev.image?.credit ?? ev.sources[0]?.name ?? 'Archive',
      sourceUrl: ev.image?.sourceUrl ?? ev.sources[0]?.url,
      exhibitId: ev.id,
    });
  },

  fetchKnowledge: async (year, wing) => {
    const key = `v7-${wing}-${year}`;
    const cached = clientKnowledgeCache.get(key);
    if (cached) {
      set({ activeKnowledge: cached, loadingKnowledge: false });
      return;
    }
    // Pre-populate verified referenced web photos immediately in 0ms!
    const instant = getInstantKnowledge(year, wing);
    set({ activeKnowledge: instant, loadingKnowledge: true });
    // Prefetch adjacent years' 3 hero images on idle
    if (typeof window !== 'undefined') {
      const adjacent = [year - 1, year + 1].filter((y) => y >= 2006 && y <= 2046);
      setTimeout(() => {
        for (const y of adjacent) {
          for (const ev of getHistoryEventsForYear(y)) {
            if (ev.image?.url) {
              const img = new Image();
              img.src = ev.image.url;
            }
          }
        }
      }, 300);
    }
    try {
      const res = await fetch(`/api/knowledge?year=${year}&wing=${wing}`);
      if (!res.ok) throw new Error('Failed');
      const payload = (await res.json()) as KnowledgePayload;
      const merged: KnowledgePayload = {
        ...payload,
        media: payload.media && payload.media.length >= 4 ? payload.media : instant.media,
        aiSynthesis: payload.aiSynthesis || instant.aiSynthesis,
      };
      clientKnowledgeCache.set(key, merged);
      set({ activeKnowledge: merged, loadingKnowledge: false });
    } catch {
      clientKnowledgeCache.set(key, instant);
      set({ activeKnowledge: instant, loadingKnowledge: false });
    }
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

  sendP2PBluffChallenge: (card) => {
    const payload: BluffChallengePayload = {
      id: `bluff-${Date.now()}`,
      challenger: get().localPeerName,
      cardId: card.id,
      cardTitle: card.title,
      pitch: card.pitch,
      year: card.year,
      isReal: card.isRealInvention ? 1 : 0,
    };
    soundEngine.playChip();
    p2pManager.broadcastBluff(payload);
  },

  receiveP2PBluff: (bluff) => {
    soundEngine.playChip();
    set({ incomingBluff: bluff });
  },

  answerP2PBluff: (guessReal) => {
    const current = get().incomingBluff;
    if (!current) return false;
    const won = (current.isReal === 1) === guessReal;
    get().recordCasinoResult(won);
    set({ incomingBluff: null });
    return won;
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
    const alreadyReported = get().glitchReports.some(
      (r) => r.exhibitId === exhibitId && r.isCorrect
    );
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
