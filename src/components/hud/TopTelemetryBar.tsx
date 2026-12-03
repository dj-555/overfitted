'use client';

import { useMemo } from 'react';
import {
  AlertTriangle,
  Award,
  Bot,
  Cpu,
  Eye,
  ShieldCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DETECTIVE_ANOMALIES, MATRIX_GLITCHES } from '@/lib/catalog';
import { computeGlobalImpact } from '@/lib/metrics';
import { useMuseumStore } from '@/store/useMuseumStore';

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
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);
  const fallback2D = useMuseumStore((s) => s.fallback2D);
  const chronoTokens = useMuseumStore((s) => s.chronoTokens);

  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const toggleAudio = useMuseumStore((s) => s.toggleAudio);
  const toggleLowGpu = useMuseumStore((s) => s.toggleLowGpu);
  const toggleFallback2D = useMuseumStore((s) => s.toggleFallback2D);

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

  const locationLabel =
    viewMode === 'hub'
      ? 'GALAXIE GARGANTUA · 41 TERRES'
      : viewMode === 'plunging' || viewMode === 'warping'
        ? `TRANSFERT TROU NOIR → ${activeYear}`
        : viewMode === 'casino-3d'
          ? 'CASINO 3D ORBITAL'
          : viewMode === 'wing-explorer'
            ? 'MUSÉE 3D · AILE NAMIB (2018)'
            : viewMode === 'wing-ocean'
              ? 'MUSÉE 3D · AILE OCÉAN (2020)'
              : `MUSÉE 3D · TERRE-${activeYear}`;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 p-3 sm:p-4">
      {/* Brand + Passeport Temporel */}
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/12 bg-[#050811]/80 px-4 py-2 shadow-xl backdrop-blur-xl">
        <button type="button" onClick={returnToHub} className="text-left">
          <div className="font-display text-sm font-bold tracking-wide text-amber-300">
            CHRONOMUSÉE 2046
          </div>
          <div className="font-mono-tech text-[10px] text-slate-400">{locationLabel}</div>
        </button>

        <div className="hidden h-6 w-px bg-white/10 sm:block" />

        <button
          type="button"
          onClick={() => setActiveModal('passeport')}
          className="flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          title="Ouvrir le Passeport Temporel"
        >
          <Award className="h-3.5 w-3.5 text-cyan-300" />
          <span className="font-mono-tech">
            {visitedYears.length}/41 · {collectedExhibitIds.length}★
          </span>
        </button>

        <div className="hidden font-mono-tech text-xs font-bold text-amber-200 md:block">
          {chronoTokens} 🪙
        </div>
      </div>

      {/* Center: Data Detective Counter */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#050811]/80 px-3.5 py-2 shadow-xl backdrop-blur-xl">
        <div className="text-xs">
          <span className="text-slate-400">Impact : </span>
          <span
            className={`font-mono-tech font-bold ${
              impact.isCorrupted ? 'text-rose-400' : 'text-emerald-300'
            }`}
          >
            {impact.totalImpact.toLocaleString('fr-FR')} pts
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveModal('detective')}
          className="flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Vérifier ce chiffre
        </button>
      </div>

      {/* Right Controls: P2P, Glitches, Curator, Audio, GPU, 2D */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/12 bg-[#050811]/80 px-3 py-2 shadow-xl backdrop-blur-xl">
        <div
          className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-200"
          title="Visiteurs connectés en P2P WebRTC (Trystero)"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              peerCount > 0 ? 'animate-pulse bg-emerald-400' : 'bg-cyan-400'
            }`}
          />
          <Users className="h-3.5 w-3.5 text-cyan-300" />
          <span className="font-mono-tech">{peerCount + 1} P2P</span>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal('glitches')}
          className="flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-200 transition hover:bg-rose-500/30"
          title="Journal Bug dans la matrice"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          <span className="font-mono-tech">
            {solvedGlitches}/{MATRIX_GLITCHES.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('curator')}
          className="flex items-center gap-1 rounded-lg border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200 transition hover:bg-violet-500/30"
        >
          <Bot className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">IA Guide</span>
        </button>

        <button
          type="button"
          onClick={toggleAudio}
          className="rounded-lg bg-white/5 p-1.5 text-slate-200 transition hover:bg-white/15"
          title={audioEnabled ? 'Couper le son spatial' : 'Activer le son spatial'}
        >
          {audioEnabled ? (
            <Volume2 className="h-4 w-4 text-amber-300" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleLowGpu}
          className={`rounded-lg p-1.5 text-xs transition ${
            lowGpuMode
              ? 'bg-amber-500/30 text-amber-200'
              : 'bg-white/5 text-slate-300 hover:bg-white/15'
          }`}
          title="Mode Éco GPU"
        >
          <Cpu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleFallback2D}
          className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs transition ${
            fallback2D
              ? 'bg-cyan-500/30 text-cyan-200'
              : 'bg-white/5 text-slate-300 hover:bg-white/15'
          }`}
          title="Mode Accessible 2D"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{fallback2D ? 'Vue 3D' : 'Mode 2D'}</span>
        </button>
      </div>
    </header>
  );
}
