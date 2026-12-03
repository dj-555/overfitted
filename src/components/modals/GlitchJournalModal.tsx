'use client';

import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { MATRIX_GLITCHES } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function GlitchJournalModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const glitchReports = useMuseumStore((s) => s.glitchReports);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);

  if (activeModal !== 'glitches') return null;

  const solvedIds = new Set(glitchReports.filter((r) => r.isCorrect).map((r) => r.glitchId));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl border border-rose-400/30 bg-slate-950/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="font-mono-tech text-[11px] uppercase tracking-widest text-rose-400">
          Bug dans la matrice · CESI Saint-Nazaire
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          Journal des Anomalies Temporelles
        </h2>
        <p className="mt-1 text-xs text-slate-300">
          Vos souvenirs de 2046 s&apos;effritent : repérez les 3 incohérences cachées dans les salles
          et cliquez sur « Signaler une anomalie » (+25 🪙 chacune).
        </p>

        <div className="mt-4 space-y-3">
          {MATRIX_GLITCHES.map((g) => {
            const solved = solvedIds.has(g.id);
            return (
              <div
                key={g.id}
                className={`rounded-2xl border p-4 ${
                  solved
                    ? 'border-emerald-400/35 bg-emerald-500/10'
                    : 'border-rose-400/25 bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs font-bold text-amber-300">
                    Secteur {g.year} · {g.type}
                  </span>
                  {solved ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Résolu
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> À enquêter
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  {solved ? g.expectedReason : `Indice : Inspectez les artefacts du secteur ${g.year}.`}
                </p>
                {!solved && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      if (g.year === 2018) enterWing('explorer');
                      else jumpToYear(g.year);
                    }}
                    className="mt-2 rounded-lg bg-rose-500/25 px-3 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/40"
                  >
                    Téléportation vers {g.year}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
