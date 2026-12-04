'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { getChamberMeta } from '@/lib/catalog';
import { narratorEngine } from '@/lib/narrator';
import { soundEngine } from '@/lib/audio';
import { p2pManager } from '@/lib/p2p';
import { useMuseumStore } from '@/store/useMuseumStore';
import { TopTelemetryBar } from '@/components/hud/TopTelemetryBar';
import { EditorialGridOverlay } from '@/components/hud/EditorialGridOverlay';
import { TransitionOverlay } from '@/components/hud/TransitionOverlay';
import { BottomRightAssistantWidget } from '@/components/hud/BottomRightAssistantWidget';
import { PlanetTelemetryCard } from '@/components/hud/PlanetTelemetryCard';
import { ChronoRingScrubber } from '@/components/hud/ChronoRingScrubber';
import { ChamberOverlay } from '@/components/hud/ChamberOverlay';
import { ProfessorLectureDock } from '@/components/hud/ProfessorLectureDock';
import { Fallback2DView } from '@/components/hud/Fallback2DView';
import { ExhibitModal } from '@/components/modals/ExhibitModal';
import { WallMediaModal } from '@/components/modals/WallMediaModal';
import { CasinoModal } from '@/components/modals/CasinoModal';
import { DataDetectiveModal } from '@/components/modals/DataDetectiveModal';
import { GlitchJournalModal } from '@/components/modals/GlitchJournalModal';
import { CuratorChatDrawer } from '@/components/modals/CuratorChatDrawer';
import { PasseportModal } from '@/components/modals/PasseportModal';

const MuseumCanvas = dynamic(
  () => import('@/components/3d/MuseumCanvas').then((m) => m.MuseumCanvas),
  { ssr: false }
);

export default function HomePage() {
  const fallback2D = useMuseumStore((s) => s.fallback2D);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const autoNarrate = useMuseumStore((s) => s.autoNarrate);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const localPeerName = useMuseumStore((s) => s.localPeerName);
  const localPeerColor = useMuseumStore((s) => s.localPeerColor);

  const hydrate = useMuseumStore((s) => s.hydrate);
  const setPeers = useMuseumStore((s) => s.setPeers);
  const receiveRemoteNote = useMuseumStore((s) => s.receiveRemoteNote);
  const receiveP2PBluff = useMuseumStore((s) => s.receiveP2PBluff);
  const incomingBluff = useMuseumStore((s) => s.incomingBluff);
  const answerP2PBluff = useMuseumStore((s) => s.answerP2PBluff);

  useEffect(() => {
    void hydrate();
    const unlock = () => {
      soundEngine.unlockAndStart();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [hydrate]);

  // Trigger automatic voice narration when entering a gallery if autoNarrate is enabled
  useEffect(() => {
    if (
      autoNarrate &&
      (viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean')
    ) {
      const meta = getChamberMeta(activeYear);
      void narratorEngine.narrateYearOrExhibit({
        year: activeYear,
        title: meta.planetName,
        summary: meta.breakthrough,
        aiSynthesis: activeKnowledge?.aiSynthesis,
      });
    }
  }, [viewMode, activeYear, autoNarrate, activeKnowledge?.aiSynthesis]);

  useEffect(() => {
    const roomId =
      viewMode === 'chamber'
        ? `cm2046-year-${activeYear}`
        : `cm2046-${
            viewMode === 'warping' || viewMode === 'plunging' ? 'hub' : viewMode
          }`;

    p2pManager.connect(
      roomId,
      { name: localPeerName, color: localPeerColor },
      {
        onPeersChange: setPeers,
        onNoteReceived: receiveRemoteNote,
        onBluffReceived: receiveP2PBluff,
      }
    );
  }, [
    viewMode,
    activeYear,
    localPeerName,
    localPeerColor,
    setPeers,
    receiveRemoteNote,
    receiveP2PBluff,
  ]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#04060d]">
      {fallback2D ? <Fallback2DView /> : <MuseumCanvas />}

      <EditorialGridOverlay />
      <TopTelemetryBar />
      <PlanetTelemetryCard />
      <ChronoRingScrubber />
      <ChamberOverlay />
      <ProfessorLectureDock />
      <TransitionOverlay />
      <BottomRightAssistantWidget />

      <ExhibitModal />
      <WallMediaModal />
      <CasinoModal />
      <DataDetectiveModal />
      <GlitchJournalModal />
      <CuratorChatDrawer />
      <PasseportModal />

      {incomingBluff && (
        <div className="fixed left-1/2 top-20 z-50 w-[92vw] max-w-md -translate-x-1/2 rounded-2xl border border-amber-300/50 bg-[#060913]/95 p-4 shadow-2xl backdrop-blur-xl">
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-amber-300">
            Défi P2P WebRTC en direct de {incomingBluff.challenger} ({incomingBluff.year})
          </div>
          <div className="mt-1 font-display text-sm font-semibold text-white">
            {incomingBluff.cardTitle}
          </div>
          <p className="mt-1 text-xs text-slate-300">{incomingBluff.pitch}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => answerP2PBluff(true)}
              className="flex-1 rounded-lg bg-emerald-500 py-1.5 text-xs font-bold text-slate-950"
            >
              Vraie Archive (+35 🪙)
            </button>
            <button
              type="button"
              onClick={() => answerP2PBluff(false)}
              className="flex-1 rounded-lg bg-rose-500 py-1.5 text-xs font-bold text-white"
            >
              Hallucination IA (+35 🪙)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
