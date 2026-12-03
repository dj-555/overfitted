'use client';

import { Award, CheckCircle2, Globe2, X } from 'lucide-react';
import { ALL_YEAR_CHAMBERS } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function PasseportModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const visitedYears = useMuseumStore((s) => s.visitedYears);
  const collectedExhibitIds = useMuseumStore((s) => s.collectedExhibitIds);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);

  if (activeModal !== 'passeport') return null;

  const visitedSet = new Set(visitedYears);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cyan-400/30 bg-slate-950/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-widest text-cyan-300">
          <Award className="h-4 w-4" />
          Passeport Temporel · Exploration Multivers
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          Carnet des 41 Terres &amp; Archives Capturées
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-3.5">
            <div className="text-xs text-slate-300">Terres explorées (2006–2046)</div>
            <div className="mt-1 font-mono-tech text-2xl font-bold text-amber-300">
              {visitedSet.size} / 41
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5">
            <div className="text-xs text-slate-300">Artefacts 3D capturés ([E] / Clic)</div>
            <div className="mt-1 font-mono-tech text-2xl font-bold text-emerald-300">
              {collectedExhibitIds.length}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="text-xs font-semibold text-slate-300">
            Cliquez sur une Terre pour plonger directement via Gargantua :
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-8">
            {ALL_YEAR_CHAMBERS.map((c) => {
              const visited = visitedSet.has(c.year);
              return (
                <button
                  key={c.year}
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    jumpToYear(c.year);
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border p-2 transition ${
                    visited
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-amber-300/50 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-1 font-mono-tech text-xs font-bold">
                    {c.year}
                    {visited && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-[9px] text-slate-400">
                    {c.planetName.split('·')[1]?.trim() ?? 'Terra'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-slate-300">
          <Globe2 className="h-4 w-4 shrink-0 text-cyan-300" />
          Astuce : Dans chaque musée 3D, marchez avec <strong className="text-white">ZQSD / WASD</strong> et appuyez sur <strong className="text-amber-300">[E]</strong> près d&apos;un piédestal pour capturer l&apos;archive (+10 🪙).
        </div>
      </div>
    </div>
  );
}
