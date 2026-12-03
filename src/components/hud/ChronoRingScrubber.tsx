'use client';

import { Compass, Dices, Lock, Rocket, Waves } from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

const MILESTONES = [2006, 2010, 2015, 2018, 2019, 2020, 2022, 2026, 2035, 2038, 2042, 2046];

export function ChronoRingScrubber() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);

  const focusPlanet = useMuseumStore((s) => s.focusPlanet);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);

  if (viewMode !== 'hub') return null;

  const meta = getChamberMeta(activeYear);

  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 p-3 sm:p-4">
      {/* Milestone Earth Selector Strip */}
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#050811]/75 px-3 py-1.5 shadow-xl backdrop-blur-xl">
        {MILESTONES.map((year) => {
          const isSelected = activeYear === year;
          const isLocked2046 = year === 2046 && !unlocked2046;
          return (
            <button
              key={year}
              type="button"
              onClick={() => focusPlanet({ kind: 'year', year })}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono-tech text-xs transition ${
                isSelected
                  ? 'bg-amber-400 font-bold text-slate-950 shadow-[0_0_15px_rgba(251,191,36,0.45)]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/15'
              }`}
            >
              {year}
              {isLocked2046 && <Lock className="h-3 w-3 text-violet-300" />}
            </button>
          );
        })}
      </div>

      {/* Galactic Scrubber + Planet Docks + 3D Casino */}
      <div className="pointer-events-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#050811]/85 px-4 py-3 shadow-2xl backdrop-blur-2xl">
        <div className="flex min-w-[240px] flex-1 items-center gap-3">
          <span className="font-mono-tech text-xs text-slate-400">2006</span>
          <div className="flex-1">
            <input
              type="range"
              min={2006}
              max={2046}
              value={activeYear}
              onChange={(e) => {
                const yr = Number(e.target.value);
                focusPlanet({ kind: 'year', year: yr });
              }}
              aria-label="Sélecteur de Terre 2006 à 2046"
              className="h-1.5 w-full cursor-pointer accent-amber-400"
            />
            <div className="mt-0.5 flex justify-between font-mono-tech text-[10px] text-slate-400">
              <span>{meta.planetName}</span>
              <span className="text-amber-300">{meta.breakthrough.slice(0, 36)}</span>
            </div>
          </div>
          <span className="font-mono-tech text-xs text-slate-400">2046</span>

          <button
            type="button"
            onClick={() => jumpToYear(activeYear)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-300"
          >
            <Rocket className="h-3.5 w-3.5" />
            Plonger ({activeYear})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => focusPlanet({ kind: 'wing', wing: 'explorer' })}
            className="flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
          >
            <Compass className="h-3.5 w-3.5" />
            Planète Namib
          </button>

          <button
            type="button"
            onClick={() => focusPlanet({ kind: 'wing', wing: 'ocean' })}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/30"
          >
            <Waves className="h-3.5 w-3.5" />
            Planète Océan
          </button>

          <button
            type="button"
            onClick={enterCasino3D}
            className="flex items-center gap-1.5 rounded-xl border border-yellow-300/60 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.35)] transition hover:brightness-110"
          >
            <Dices className="h-4 w-4" />
            Roulette &amp; Cartes 3D
          </button>
        </div>
      </div>
    </footer>
  );
}
