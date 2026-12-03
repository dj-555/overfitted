'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { getExhibitsForYear, MATRIX_GLITCHES } from '@/lib/catalog';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function proxyImg(url: string) {
  if (url.startsWith('data:') || url.startsWith('/')) return url;
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}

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
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((speaking) => setIsSpeaking(speaking));
  }, []);

  if (activeModal !== 'exhibit' || !selectedExhibitId) return null;

  const allPool = [...exhibits, ...getExhibitsForYear(activeYear, exhibits)];
  const exhibit = allPool.find((e) => e.id === selectedExhibitId);
  if (!exhibit) return null;

  const isLocked = Boolean(exhibit.vipLocked && !unlocked2046);
  const glitch = MATRIX_GLITCHES.find((g) => g.exhibitId === exhibit.id);
  const isCollected = collectedExhibitIds.includes(exhibit.id);
  const mediaGallery = activeKnowledge?.media ?? [];
  const leadMedia = mediaGallery[0];

  const close = () => {
    narratorEngine.stop();
    setReportOpen(false);
    setFeedback(null);
    selectExhibit(null);
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber">
            {exhibit.year} · {exhibit.wing.toUpperCase()}
          </Badge>
          {isCollected && <Badge variant="emerald">✓ Archive Capturée</Badge>}
          {glitch && <Badge variant="rose">⚠ Anomalie détectée</Badge>}
        </div>

        <h2 className="mt-2 font-display text-2xl font-semibold text-white">{exhibit.title}</h2>
        <p className="text-xs text-slate-400">{exhibit.subtitle}</p>

        {isLocked ? (
          <div className="mt-5 rounded-2xl border border-violet-400/35 bg-violet-500/10 p-6 text-center">
            <Lock className="mx-auto h-8 w-8 text-violet-300" />
            <div className="mt-2 font-display text-base font-semibold text-violet-200">
              Archive Quantique 2046 Verrouillée
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Remportez 3 manches de Cartes 3D ou le Jackpot sur la Roulette 3D pour déverrouiller
              ce souvenir futur.
            </p>
            <Button variant="amber" className="mt-4" onClick={enterCasino3D}>
              <Sparkles className="h-3.5 w-3.5" />
              Entrer au Casino 3D
            </Button>
          </div>
        ) : (
          <>
            {/* Uncropped High-Res Photograph */}
            {leadMedia && (
              <div className="relative mt-4 flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={proxyImg(leadMedia.imageUrl)}
                  alt={leadMedia.title}
                  className="max-h-full max-w-full object-contain"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black via-black/75 to-transparent px-3 py-2">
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
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Narrative Voice Audio Guide Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
              <div className="text-xs text-slate-300">
                <strong className="text-white">Audioguide Narratif IA</strong> — Écoutez
                l&apos;histoire de cette percée
              </div>
              <Button
                size="sm"
                variant={isSpeaking ? 'destructive' : 'amber'}
                onClick={() => {
                  if (isSpeaking) {
                    narratorEngine.stop();
                  } else {
                    void narratorEngine.narrateYearOrExhibit({
                      year: exhibit.year,
                      title: exhibit.title,
                      summary: exhibit.summary,
                      aiSynthesis: activeKnowledge?.aiSynthesis,
                    });
                  }
                }}
              >
                {isSpeaking ? (
                  <Square className="h-3 w-3" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                {isSpeaking ? 'Arrêter' : 'Écouter'}
              </Button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-200">{exhibit.summary}</p>

            {activeKnowledge?.aiSynthesis && (
              <div className="mt-3 rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-3 text-xs leading-relaxed text-cyan-100">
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
                <Badge key={t}>#{t}</Badge>
              ))}
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              {!reportOpen ? (
                <Button
                  variant="outline"
                  onClick={() => setReportOpen(true)}
                  className="border-rose-400/35 bg-rose-500/10 text-rose-200 hover:bg-rose-500/25"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Signaler une anomalie (Bug dans la matrice)
                </Button>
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
                    className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                  />
                  <div className="flex items-center gap-2">
                    <Button type="submit" variant="destructive" size="sm">
                      Enregistrer l&apos;indice
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setReportOpen(false)}
                    >
                      Annuler
                    </Button>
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
      </DialogContent>
    </Dialog>
  );
}
