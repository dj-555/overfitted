'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import { getExhibitsForYear, MATRIX_GLITCHES } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function ExhibitModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedExhibitId = useMuseumStore((s) => s.selectedExhibitId);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const reportGlitch = useMuseumStore((s) => s.reportGlitch);

  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (activeModal !== 'exhibit' || !selectedExhibitId) return null;

  const allPool = [...exhibits, ...getExhibitsForYear(activeYear, exhibits)];
  const exhibit = allPool.find((e) => e.id === selectedExhibitId);
  if (!exhibit) return null;

  const isLocked = Boolean(exhibit.vipLocked && !unlocked2046);
  const glitch = MATRIX_GLITCHES.find((g) => g.exhibitId === exhibit.id);

  const close = () => {
    setReportOpen(false);
    setFeedback(null);
    selectExhibit(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-slate-950/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={close}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="font-mono-tech text-xs uppercase tracking-widest text-amber-300">
          {exhibit.year} · {exhibit.wing.toUpperCase()}
        </div>

        <h2 className="mt-1 font-display text-xl font-bold text-white">{exhibit.title}</h2>
        <p className="text-xs text-slate-400">{exhibit.subtitle}</p>

        {isLocked ? (
          <div className="mt-5 rounded-2xl border border-violet-400/35 bg-violet-500/10 p-4 text-center">
            <Lock className="mx-auto h-8 w-8 text-violet-300" />
            <div className="mt-2 font-display text-sm font-bold text-violet-200">
              Archive Quantique 2046 Verrouillée
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Remportez 3 manches de Bluff ou le Jackpot dans le Casino des Époques pour déverrouiller
              ce souvenir futur.
            </p>
            <button
              type="button"
              onClick={() => setActiveModal('casino')}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ouvrir le Casino des Époques
            </button>
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">{exhibit.summary}</p>

            {glitch && (
              <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                <span className="font-semibold">Indice mémoriel instable :</span> {glitch.clueText}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {exhibit.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300"
                >
                  #{t}
                </span>
              ))}
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              {!reportOpen ? (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/30"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Signaler une anomalie (Bug dans la matrice)
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = reportGlitch(exhibit.id, reason || 'Anomalie signalée');
                    setFeedback(
                      res.isCorrect
                        ? `Anomalie confirmée ! +${res.reward} Chrono-Tokens ajoutés au journal.`
                        : 'Signalement enregistré dans votre journal (aucun glitch critique détecté ici).'
                    );
                  }}
                  className="space-y-2"
                >
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Décrivez l'incohérence (date anachronique, plan inversé...)"
                    className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-400"
                    >
                      Enregistrer l&apos;indice
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              )}

              {feedback && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  {feedback}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
