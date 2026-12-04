'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Compass, Cpu, Eye, Map, Volume2, VolumeX, Waves } from 'lucide-react';
import { DETECTIVE_ANOMALIES, MATRIX_GLITCHES } from '@/lib/catalog';
import { computeGlobalImpact } from '@/lib/metrics';
import { useMuseumStore } from '@/store/useMuseumStore';

export function TopTelemetryBar() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const simulatedAnomalyId = useMuseumStore((s) => s.simulatedAnomalyId);
  const glitchReports = useMuseumStore((s) => s.glitchReports);
  const visitedYears = useMuseumStore((s) => s.visitedYears);
  const audioEnabled = useMuseumStore((s) => s.audioEnabled);
  const lowGpuMode = useMuseumStore((s) => s.lowGpuMode);
  const fallback2D = useMuseumStore((s) => s.fallback2D);

  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const returnToHub = useMuseumStore((s) => s.returnToHub);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);
  const toggleAudio = useMuseumStore((s) => s.toggleAudio);
  const toggleLowGpu = useMuseumStore((s) => s.toggleLowGpu);
  const toggleFallback2D = useMuseumStore((s) => s.toggleFallback2D);

  const [wingsOpen, setWingsOpen] = useState(false);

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

  const isWalkable =
    viewMode === 'chamber' || viewMode === 'wing-explorer' || viewMode === 'wing-ocean';

  // Iconic Mints Minimal Gallery Top Bar when inside any sunlit 3D Earth Museum
  if (isWalkable && !fallback2D) {
    return (
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5">
        <button
          type="button"
          onClick={returnToHub}
          className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-slate-950/65 px-4 py-2 text-left text-white backdrop-blur-md transition hover:bg-slate-950/85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/30 font-display text-sm font-bold">
            CM
          </span>
          <div>
            <div className="font-mono-tech text-[10px] tracking-[0.2em] text-amber-300">
              CHRONOMUSÉE
            </div>
            <div className="font-display text-xs font-semibold">
              {viewMode === 'wing-explorer'
                ? 'AILE II · NAMIB 2018'
                : viewMode === 'wing-ocean'
                  ? 'AILE III · OCÉAN 2020'
                  : `TERRE · ${activeYear}`}
            </div>
          </div>
        </button>

        {/* Iconic Mints Signature White Floating Pill (Top-Right) */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1.5 text-slate-900 shadow-[0_10px_30px_rgba(0,0,0,0.22)] backdrop-blur-md">
          <button
            type="button"
            onClick={returnToHub}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:bg-slate-100"
            title="Retour à la Galaxie Gargantua"
          >
            <Map className="h-4 w-4" />
            <span className="hidden sm:inline">Galaxie</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('detective')}
            className="rounded-full px-2.5 py-1.5 font-mono-tech text-[11px] font-semibold transition hover:bg-slate-100"
            title="Audit Data Detective"
          >
            {impact.totalImpact.toLocaleString('fr-FR')}
          </button>
          <button
            type="button"
            onClick={toggleAudio}
            className={`rounded-full p-2 transition ${
              audioEnabled ? 'bg-amber-100 text-amber-900' : 'hover:bg-slate-100'
            }`}
            title={audioEnabled ? 'Couper la musique' : 'Activer la musique'}
          >
            {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleLowGpu}
            className={`rounded-full p-2 transition ${
              lowGpuMode ? 'bg-amber-200 text-slate-950' : 'hover:bg-slate-100'
            }`}
            title="Mode Éco GPU / Ombres"
          >
            <Cpu className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleFallback2D}
            className="rounded-full p-2 transition hover:bg-slate-100"
            title="Mode Accessible 2D"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </header>
    );
  }

  // Delta Cafés Inspired Centered Floating Pill Navbar (Galaxy Hub & 2D Mode)
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-4 pt-4 sm:px-8">
      {/* Far-Left Ambient Audio Pill */}
      <button
        type="button"
        onClick={toggleAudio}
        className="pointer-events-auto hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#120b0a]/85 text-white shadow-xl backdrop-blur-2xl transition hover:border-amber-300/60 md:flex"
        title={audioEnabled ? 'Couper ambiance spatiale' : 'Activer ambiance spatiale'}
      >
        {audioEnabled ? (
          <Volume2 className="h-4 w-4 text-amber-300" />
        ) : (
          <VolumeX className="h-4 w-4 text-slate-300" />
        )}
      </button>

      {/* Centered Oversized Floating Pill Navbar with Center Emblem */}
      <nav className="pointer-events-auto relative mx-auto flex h-16 w-full max-w-5xl items-center justify-between rounded-full border border-white/15 bg-[#120b0a]/85 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl sm:px-8">
        {/* Left Nav Group */}
        <div className="flex items-center gap-4 text-xs font-semibold tracking-wider text-slate-200 sm:gap-7">
          <button
            type="button"
            onClick={returnToHub}
            className={`uppercase transition hover:text-amber-300 ${
              viewMode === 'hub' ? 'text-amber-300' : ''
            }`}
          >
            Galaxie
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setWingsOpen((o) => !o)}
              className="flex items-center gap-1 uppercase transition hover:text-amber-300"
            >
              Ailes <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {wingsOpen && (
              <div className="absolute left-0 top-11 z-50 w-56 rounded-2xl border border-white/15 bg-[#120b0a]/95 p-2 shadow-2xl backdrop-blur-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setWingsOpen(false);
                    enterWing('explorer');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-amber-200 hover:bg-white/10"
                >
                  <Compass className="h-4 w-4" />
                  Aile II · Namib (2018)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWingsOpen(false);
                    enterWing('ocean');
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-cyan-200 hover:bg-white/10"
                >
                  <Waves className="h-4 w-4" />
                  Aile III · Surfrider (2020)
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={enterCasino3D}
            className="hidden uppercase transition hover:text-amber-300 sm:inline"
          >
            Casino 3D
          </button>

          <Link
            href="/chronique"
            className="hidden uppercase text-amber-200 transition hover:text-amber-300 md:inline"
          >
            Chronique
          </Link>
        </div>

        {/* Center Delta-Style Geometric Crest Emblem */}
        <button
          type="button"
          onClick={returnToHub}
          className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-b from-rose-600 to-amber-500 text-white shadow-[0_0_24px_rgba(225,29,72,0.5)] transition hover:scale-105"
          title="ChronoMusée 2046"
        >
          <span className="font-display text-xs font-bold tracking-wider">CM46</span>
          <span className="font-mono-tech text-[8px] opacity-90">GARGANTUA</span>
        </button>

        {/* Right Nav Group */}
        <div className="flex items-center gap-4 text-xs font-semibold tracking-wider text-slate-200 sm:gap-7">
          <button
            type="button"
            onClick={() => setActiveModal('detective')}
            className="uppercase transition hover:text-emerald-300"
          >
            Audit{' '}
            <span className={impact.isCorrupted ? 'text-rose-400' : 'text-emerald-300'}>●</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('glitches')}
            className="hidden uppercase transition hover:text-rose-300 md:inline"
          >
            Anomalies {solvedGlitches}/{MATRIX_GLITCHES.length}
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('passeport')}
            className="uppercase transition hover:text-cyan-300"
          >
            {visitedYears.length}/41
          </button>
        </div>
      </nav>

      {/* Far-Right Accessibility / GPU Pill */}
      <div className="pointer-events-auto hidden h-12 items-center gap-1.5 rounded-full border border-white/15 bg-[#120b0a]/85 px-3 shadow-xl backdrop-blur-2xl md:flex">
        <button
          type="button"
          onClick={toggleLowGpu}
          className={`rounded-full p-1.5 transition ${
            lowGpuMode ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
          }`}
          title="Mode Éco GPU"
        >
          <Cpu className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={toggleFallback2D}
          className={`rounded-full px-2 py-1 text-[11px] font-semibold transition ${
            fallback2D ? 'bg-cyan-400 text-slate-950' : 'text-slate-200 hover:text-white'
          }`}
          title="Mode Accessible 2D"
        >
          {fallback2D ? '3D' : '2D'}
        </button>
      </div>
    </header>
  );
}
