'use client';

import { Compass, Lock, Rocket, Sparkles, Waves } from 'lucide-react';
import { useMuseumStore } from '@/store/useMuseumStore';

const MILESTONES = [2006, 2010, 2018, 2020, 2026, 2035, 2038, 2046];

export function ChronoRingScrubber() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);

  if (viewMode !== 'hub') return null;

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2.5 p-3 sm:p-5">
      {/* Milestone Quick Pills */}
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-slate-950/65 px-3 py-2 backdrop-blur-md">
        {MILESTONES.map((year) => {
          const isSelected = activeYear === year;
          const isLocked2046 = year === 2046 && !unlocked2046;
          return (
            <button
              key={year}
              type="button"
              onClick={() => jumpToYear(year)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono-tech text-xs transition ${
                isSelected
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'bg-white/5 text-slate-300 hover:bg-white/15'
              }`}
            >
              {year}
              {isLocked2046 && <Lock className="h-3 w-3 text-violet-300" />}
            </button>
          );
        })}
      </div>

      {/* Main Scrubber + Wing Docks + Casino */}
      <div className="pointer-events-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-950/75 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-1 items-center gap-3 min-w-[220px]">
          <span className="font-mono-tech text-xs text-slate-400">2006</span>
          <input
            type="range"
            min={2006}
            max={2046}
            value={activeYear}
            onChange={(e) => useMuseumStore.setState({ activeYear: Number(e.target.value) })}
            aria-label="Sélecteur d'année 2006 à 2046"
            className="h-1.5 w-full cursor-pointer accent-amber-400"
          />
          <span className="font-mono-tech text-xs text-slate-400">2046</span>
          <button
            type="button"
            onClick={() => jumpToYear(activeYear)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
          >
            <Rocket className="h-3.5 w-3.5" />
            Plonger en {activeYear}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => enterWing('explorer')}
            className="flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-medium text-amber-200 transition hover:bg-amber-500/30"
          >
            <Compass className="h-3.5 w-3.5" />
            Aile II · Namib
          </button>

          <button
            type="button"
            onClick={() => enterWing('ocean')}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/30"
          >
            <Waves className="h-3.5 w-3.5" />
            Aile III · Océan
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('casino')}
            className="flex items-center gap-1.5 rounded-xl border border-yellow-300/50 bg-gradient-to-r from-amber-500/30 to-violet-500/30 px-3.5 py-2 text-xs font-bold text-yellow-200 shadow-lg transition hover:brightness-125"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Casino des Époques
          </button>
        </div>
      </div>
    </footer>
  );
}
