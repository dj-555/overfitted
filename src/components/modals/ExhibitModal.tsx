'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { getExhibitsForYear, MATRIX_GLITCHES } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function ExhibitModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedExhibitId = useMuseumStore((s) => s.selectedExhibitId);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const collectedExhibitIds = useMuseumStore((s) => s.collectedExhibitIds);

  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);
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
  const isCollected = collectedExhibitIds.includes(exhibit.id);
  const leadMedia = activeKnowledge?.media?.[0];

  const close = () => {
    setReportOpen(false);
    setFeedback(null);
    selectExhibit(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-slate-950/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={close}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-amber-300">
          <span>
            {exhibit.year} · {exhibit.wing.toUpperCase()}
          </span>
          {isCollected && (
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
              ✓ Archive Capturée
            </span>
          )}
        </div>

        <h2 className="mt-1 font-display text-xl font-bold text-white">{exhibit.title}</h2>
        <p className="text-xs text-slate-400">{exhibit.subtitle}</p>

        {isLocked ? (
          <div className="mt-5 rounded-2xl border border-violet-400/35 bg-violet-500/10 p-5 text-center">
            <Lock className="mx-auto h-8 w-8 text-violet-300" />
            <div className="mt-2 font-display text-sm font-bold text-violet-200">
              Archive Quantique 2046 Verrouillée
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Remportez 3 manches de Cartes 3D ou le Jackpot sur la Roulette 3D pour déverrouiller
              ce souvenir futur.
            </p>
            <button
              type="button"
              onClick={enterCasino3D}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Entrer au Casino 3D
            </button>
          </div>
        ) : (
          <>
            {/* Real NASA / Wikipedia Enriched Image Banner */}
            {leadMedia && (
              <div className="relative mt-4 h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={leadMedia.imageUrl}
                  alt={leadMedia.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent px-3 py-2">
                  <span className="font-mono-tech text-[10px] font-semibold text-amber-300">
                    ARCHIVE LIVE · {leadMedia.sourceName}
                  </span>
                  {leadMedia.sourceUrl && (
                    <a
                      href={leadMedia.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-[10px] text-cyan-300 hover:underline"
                    >
                      Consulter source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-slate-200">{exhibit.summary}</p>

            {activeKnowledge?.aiSynthesis && (
              <div className="mt-3 rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-3 text-xs text-cyan-100">
                <strong className="text-cyan-300">Synthèse IA 2046 : </strong>
                {activeKnowledge.aiSynthesis}
              </div>
            )}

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
