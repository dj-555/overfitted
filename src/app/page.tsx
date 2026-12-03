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
      }
    );
  }, [viewMode, activeYear, localPeerName, localPeerColor, setPeers, receiveRemoteNote]);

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
    </div>
  );
}
