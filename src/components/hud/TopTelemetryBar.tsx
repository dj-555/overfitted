'use client';

import { useEffect, useMemo, useState } from 'react';
import { Award, Cpu, Eye, Volume2, VolumeX } from 'lucide-react';
import { DETECTIVE_ANOMALIES, MATRIX_GLITCHES } from '@/lib/catalog';
import { computeGlobalImpact } from '@/lib/metrics';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { Button } from '@/components/ui/button';

export function TopTelemetryBar() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const simulatedAnomalyId = useMuseumStore((s) => s.simulatedAnomalyId);
  const peers = useMuseumStore((s) => s.peers);
  const glitchReports = useMuseumStore((s) => s.glitchReports);
  const visitedYears = useMuseumStore((s) => s.visitedYears);
  const collectedExhibitIds = useMuseumStore((s) => s.collectedExhibitIds);
  const audioEnabled = useMuseumStore((s) => s.audioEnabled);
  const autoNarrate = useMuseumStore((s) => s.autoNarrate);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);
  const fallback2D = useMuseumStore((s) => s.fallback2D);
  const chronoTokens = useMuseumStore((s) => s.chronoTokens);

  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);
  const toggleAudio = useMuseumStore((s) => s.toggleAudio);
  const toggleAutoNarrate = useMuseumStore((s) => s.toggleAutoNarrate);
  const toggleLowGpu = useMuseumStore((s) => s.toggleLowGpu);
  const toggleFallback2D = useMuseumStore((s) => s.toggleFallback2D);

  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((speaking) => setIsSpeaking(speaking));
  }, []);

  const activeAnomaly = useMemo(
    () => DETECTIVE_ANOMALIES.find((a) => a.id === simulatedAnomalyId) ?? null,
    [simulatedAnomalyId]
  );

  const impact = useMemo(
    () => computeGlobalImpact(exhibits, activeAnomaly),
    [exhibits, activeAnomaly]
  );

  const solvedGlitches = useMemo(() => {
    const unique = new Set(glitchReports.filter((r) => r.isCorrect).map((r) => r.glitchId));
    return unique.size;
  }, [glitchReports]);

  const peerCount = Object.keys(peers).length;

  return (
    <header className="pointer-events-auto fixed inset-x-0 top-0 z-30 border-b border-white/[0.08] bg-[#04060d]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8">
        {/* Left: Minimal Brand Mark */}
        <button
          type="button"
          onClick={returnToHub}
          className="flex items-center gap-2.5 text-left transition hover:opacity-85"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-amber-300/60 bg-amber-400/15">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          </span>
          <span className="font-display text-sm font-semibold tracking-tight text-white">
            ChronoMusée
          </span>
          <span className="hidden rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono-tech text-[10px] text-amber-300 sm:inline">
            {viewMode === 'hub' ? '2006–2046' : activeYear}
          </span>
        </button>

        {/* Center: Dot-Prefixed Editorial Navigation (Inspired by Awwwards Reference) */}
        <nav className="hidden items-center gap-5 text-xs font-normal text-slate-300 lg:flex">
          <button
            type="button"
            onClick={returnToHub}
            className={`flex items-center gap-1.5 transition hover:text-white ${
              viewMode === 'hub' ? 'font-medium text-white' : ''
            }`}
          >
            <span className="text-[8px] text-amber-300">■</span> Galaxie
          </button>
          <button
            type="button"
            onClick={() => enterWing('explorer')}
            className={`flex items-center gap-1.5 transition hover:text-white ${
              viewMode === 'wing-explorer' ? 'font-medium text-amber-300' : ''
            }`}
          >
            <span className="text-[8px] text-slate-500">■</span> Namib 2018
          </button>
          <button
            type="button"
            onClick={() => enterWing('ocean')}
            className={`flex items-center gap-1.5 transition hover:text-white ${
              viewMode === 'wing-ocean' ? 'font-medium text-cyan-300' : ''
            }`}
          >
            <span className="text-[8px] text-slate-500">■</span> Océan 2020
          </button>
          <button
            type="button"
            onClick={enterCasino3D}
            className={`flex items-center gap-1.5 transition hover:text-white ${
              viewMode === 'casino-3d' ? 'font-medium text-amber-300' : ''
            }`}
          >
            <span className="text-[8px] text-slate-500">■</span> Casino 3D
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('detective')}
            className="flex items-center gap-1.5 transition hover:text-white"
          >
            <span
              className={`text-[8px] ${
                impact.isCorrupted ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              ■
            </span>
            Audit {impact.totalImpact.toLocaleString('fr-FR')}
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('glitches')}
            className="flex items-center gap-1.5 transition hover:text-white"
          >
            <span className="text-[8px] text-rose-400">■</span> Anomalies {solvedGlitches}/
            {MATRIX_GLITCHES.length}
          </button>
        </nav>

        {/* Right: Voice Guide, Passeport, P2P, Utility Toggles & Rectangular CTA */}
        <div className="flex items-center gap-2">
          {/* Voice Narrator Indicator / Toggle */}
          <button
            type="button"
            onClick={() => {
              if (isSpeaking) narratorEngine.stop();
              else toggleAutoNarrate();
            }}
            className={`hidden items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] transition sm:flex ${
              isSpeaking || autoNarrate
                ? 'border-amber-300/45 bg-amber-400/15 text-amber-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
            }`}
            title="Activer/Couper l'audioguide vocal automatique"
          >
            {isSpeaking ? (
              <span className="flex h-3 items-end gap-0.5">
                <span className="h-3 w-0.5 bg-amber-300 animate-voice-bar" />
                <span className="h-2 w-0.5 bg-amber-300 animate-voice-bar" />
                <span className="h-3 w-0.5 bg-amber-300 animate-voice-bar" />
              </span>
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
            <span>{isSpeaking ? 'Stop Voix' : autoNarrate ? 'Voix Auto' : 'Voix'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('passeport')}
            className="flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono-tech text-[11px] text-slate-200 transition hover:bg-white/10"
            title="Passeport Temporel & Jetons"
          >
            <Award className="h-3.5 w-3.5 text-amber-300" />
            <span>
              {visitedYears.length}/41 · {collectedExhibitIds.length}★ · {chronoTokens}🪙
            </span>
          </button>

          <span
            className="hidden items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono-tech text-[11px] text-cyan-300 md:flex"
            title="Visiteurs WebRTC P2P en direct"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {peerCount + 1} P2P
          </span>

          <button
            type="button"
            onClick={toggleAudio}
            className="rounded-md border border-white/10 bg-white/[0.03] p-1.5 text-slate-300 hover:bg-white/10"
            title={audioEnabled ? 'Couper ambiance' : 'Ambiance spatiale'}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleLowGpu}
            className={`hidden rounded-md border p-1.5 transition sm:block ${
              lowGpuMode
                ? 'border-amber-400/40 bg-amber-400/20 text-amber-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
            }`}
            title="Mode Éco GPU"
          >
            <Cpu className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFallback2D}
            className={`rounded-md border px-2 py-1 text-[11px] transition ${
              fallback2D
                ? 'border-cyan-400/40 bg-cyan-400/20 text-cyan-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10'
            }`}
            title="Mode Accessible 2D"
          >
            <Eye className="inline h-3.5 w-3.5 sm:mr-1" />
            <span className="hidden sm:inline">{fallback2D ? '3D' : '2D'}</span>
          </button>

          <Button
            variant="editorial"
            size="sm"
            onClick={() => setActiveModal('curator')}
            className="h-8"
          >
            IA Guide
          </Button>
        </div>
      </div>
    </header>
  );
}
