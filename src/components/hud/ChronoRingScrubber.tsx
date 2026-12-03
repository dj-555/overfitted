'use client';

import { useEffect, useState } from 'react';
import { Dices, Lock, Rocket } from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';
import { Button } from '@/components/ui/button';

const MILESTONES = [2006, 2010, 2015, 2018, 2020, 2022, 2026, 2035, 2038, 2046];

export function ChronoRingScrubber() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);

  const focusPlanet = useMuseumStore((s) => s.focusPlanet);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);

  const [clockText, setClockText] = useState('');

  useEffect(() => {
    const update = () => {
      setClockText(
        new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  if (viewMode !== 'hub') return null;

  const meta = getChamberMeta(activeYear);

  return (
    <footer className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#04060d]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-8 lg:pr-44">
        {/* Left: Live Editorial Metadata (like Reference Footer) */}
        <div className="hidden items-center gap-5 text-[11px] text-slate-400 xl:flex">
          <div>
            <div className="font-medium text-white">Nuit de l&apos;Info 2026</div>
            <div className="font-mono-tech text-[10px]">20e Édition · {clockText} GMT+1</div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('detective')}
            className="text-left transition hover:text-emerald-300"
          >
            <div className="font-medium text-emerald-300">Vérifier ce chiffre →</div>
            <div className="text-[10px] text-slate-400">Audit Data Detective</div>
          </button>
        </div>

        {/* Center: Smooth 2006–2046 Scrubber + Milestones */}
        <div className="flex min-w-[260px] flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-[11px] text-slate-400">2006</span>
            <input
              type="range"
              min={2006}
              max={2046}
              value={activeYear}
              onChange={(e) => focusPlanet({ kind: 'year', year: Number(e.target.value) })}
              aria-label="Sélecteur de Terre 2006 à 2046"
              className="h-1 w-full cursor-pointer accent-amber-300"
            />
            <span className="font-mono-tech text-[11px] text-slate-400">2046</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <div className="flex flex-wrap items-center gap-1">
              {MILESTONES.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => focusPlanet({ kind: 'year', year })}
                  className={`flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono-tech text-[10px] transition ${
                    activeYear === year
                      ? 'bg-white font-semibold text-slate-950'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {year}
                  {year === 2046 && !unlocked2046 && <Lock className="h-2.5 w-2.5 text-violet-300" />}
                </button>
              ))}
            </div>
            <span className="hidden font-mono-tech text-[10px] text-amber-300 md:inline">
              {meta.planetName}
            </span>
          </div>
        </div>

        {/* Right: Primary Actions */}
        <div className="flex items-center gap-2">
          <Button variant="default" size="sm" onClick={() => jumpToYear(activeYear)}>
            <Rocket className="h-3.5 w-3.5" />
            Entrer {activeYear}
          </Button>
          <Button variant="amber" size="sm" onClick={enterCasino3D}>
            <Dices className="h-3.5 w-3.5" />
            Casino 3D
          </Button>
        </div>
      </div>
    </footer>
  );
}
