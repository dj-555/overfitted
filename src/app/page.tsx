'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { p2pManager } from '@/lib/p2p';
import { useMuseumStore } from '@/store/useMuseumStore';
import { TopTelemetryBar } from '@/components/hud/TopTelemetryBar';
import { PlanetTelemetryCard } from '@/components/hud/PlanetTelemetryCard';
import { ChronoRingScrubber } from '@/components/hud/ChronoRingScrubber';
import { ChamberOverlay } from '@/components/hud/ChamberOverlay';
import { Fallback2DView } from '@/components/hud/Fallback2DView';
import { ExhibitModal } from '@/components/modals/ExhibitModal';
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
  const localPeerName = useMuseumStore((s) => s.localPeerName);
  const localPeerColor = useMuseumStore((s) => s.localPeerColor);

  const hydrate = useMuseumStore((s) => s.hydrate);
  const setPeers = useMuseumStore((s) => s.setPeers);
  const receiveRemoteNote = useMuseumStore((s) => s.receiveRemoteNote);
  const receiveP2PBluff = useMuseumStore((s) => s.receiveP2PBluff);
  const incomingBluff = useMuseumStore((s) => s.incomingBluff);
  const answerP2PBluff = useMuseumStore((s) => s.answerP2PBluff);

  // Hydrate persisted IndexedDB state + MongoDB MCP exhibits on mount
  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  // Connect Trystero WebRTC P2P room for current walkable museum or galaxy hub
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
    <div className="relative min-h-screen w-full overflow-hidden bg-[#03050a]">
      {fallback2D ? <Fallback2DView /> : <MuseumCanvas />}

      <TopTelemetryBar />
      <PlanetTelemetryCard />
      <ChronoRingScrubber />
      <ChamberOverlay />

      <ExhibitModal />
      <CasinoModal />
      <DataDetectiveModal />
      <GlitchJournalModal />
      <CuratorChatDrawer />
      <PasseportModal />

      {incomingBluff && (
        <div className="fixed left-1/2 top-20 z-50 w-[92vw] max-w-md -translate-x-1/2 rounded-2xl border border-amber-300/50 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-xl">
          <div className="font-mono-tech text-[10px] uppercase tracking-wider text-amber-300">
            Défi P2P WebRTC en direct de {incomingBluff.challenger} ({incomingBluff.year})
          </div>
          <div className="mt-1 font-display text-sm font-bold text-white">
            {incomingBluff.cardTitle}
          </div>
          <p className="mt-1 text-xs text-slate-300">{incomingBluff.pitch}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => answerP2PBluff(true)}
              className="flex-1 rounded-xl bg-emerald-500 py-1.5 text-xs font-bold text-slate-950"
            >
              Vraie Archive (+35 🪙)
            </button>
            <button
              type="button"
              onClick={() => answerP2PBluff(false)}
              className="flex-1 rounded-xl bg-rose-500 py-1.5 text-xs font-bold text-white"
            >
              Hallucination IA (+35 🪙)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
