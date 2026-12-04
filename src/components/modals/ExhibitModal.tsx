'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Landmark,
  Lock,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { getExhibitsForYear, MATRIX_GLITCHES } from '@/lib/catalog';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';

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
  const displayImageUrl = exhibit.imageUrl || leadMedia?.imageUrl;
  const displaySourceName = exhibit.sourceName || leadMedia?.sourceName || 'NASA / Wikipedia';
  const displaySourceUrl = exhibit.sourceUrl || leadMedia?.sourceUrl;

  const wingLabel =
    exhibit.wing === 'explorer'
      ? 'AILE NAMIB'
      : exhibit.wing === 'ocean'
        ? 'AILE OCÉAN'
        : 'GRANDE GALERIE';

  const close = () => {
    narratorEngine.stop();
    setReportOpen(false);
    setFeedback(null);
    selectExhibit(null);
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-2xl">
        {/* Top Brushed-Gold Curatorial Crest */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c59b45]/35 pb-3 pr-10">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a621c]">
            <Landmark className="h-3.5 w-3.5 text-[#b48a3e]" />
            <span>Collection Permanente · ChronoMusée 2046</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-[#b48a3e]/60 bg-[#efe6d2] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#6e4b13]">
              {exhibit.year} · {wingLabel}
            </span>
            {isCollected && (
              <span className="rounded-full border border-emerald-700/35 bg-emerald-900/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-800">
                ✓ Archive Capturée
              </span>
            )}
            {glitch && (
              <span className="rounded-full border border-[#7f1d1d]/40 bg-[#7f1d1d]/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#7f1d1d]">
                ⚠ Anomalie Détectée
              </span>
            )}
          </div>
        </div>

        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#1a1512]">
          {exhibit.title}
        </h2>
        <p className="mt-0.5 text-xs font-medium text-[#85581a]">{exhibit.subtitle}</p>

        {isLocked ? (
          <div className="mt-5 rounded-2xl border-2 border-[#b48a3e]/60 bg-[#1c1613] p-6 text-center text-[#faf6ef] shadow-inner">
            <Lock className="mx-auto h-8 w-8 text-[#fbbf24]" />
            <div className="mt-2 font-display text-base font-bold text-[#fef3c7]">
              Salon Privé · Archive Quantique 2046 Verrouillée
            </div>
            <p className="mt-1 text-xs text-[#d6cec2]">
              Remportez 3 manches de Cartes 3D ou le Jackpot sur la Roulette Européenne 3D pour
              déverrouiller cette salle secrète.
            </p>
            <button
              type="button"
              onClick={enterCasino3D}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#d4af37] via-[#fbbf24] to-[#d4af37] px-5 py-2 text-xs font-bold text-[#181512] shadow-md transition hover:brightness-105"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Entrer au Salon Casino 3D
            </button>
          </div>
        ) : (
          <>
            {/* Ornate Gold Passe-Partout Artwork Frame (100% Verified Referenced Web Image!) */}
            <div className="mt-4 rounded-2xl border-2 border-[#c59b45]/75 bg-[#e9e0cf] p-2.5 shadow-inner">
              <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-[#b48a3e]/40 bg-[#14110f] sm:h-64">
                <MuseumSafeImage
                  src={displayImageUrl}
                  alt={exhibit.title}
                  year={exhibit.year}
                  sourceName={displaySourceName}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6e4b13]">
                  IMAGE RÉFÉRENCÉE · {displaySourceName} ({exhibit.year})
                </span>
                {displaySourceUrl && (
                  <a
                    href={displaySourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold text-[#7f1d1d] hover:underline"
                  >
                    Source officielle ({displaySourceName}) <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Louvre-Style Espresso & Gold Audio-Guide Console with Speaking Prof. Chronos */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c59b45]/70 bg-[#1c1613] px-4 py-3 text-[#faf6ef] shadow-md">
              <div className="flex items-center gap-3 text-xs">
                <ProfessorAvatar size={46} />
                <div>
                  <div className="font-semibold text-[#fef3c7]">
                    Prof. Chronos — Cours &amp; Audioguide IA
                  </div>
                  <div className="text-[11px] text-[#cfc5b6]">
                    {isSpeaking
                      ? 'En train de vous expliquer cette percée en direct...'
                      : `Explication vocale animée de l'œuvre (${exhibit.year})`}
                  </div>
                </div>
              </div>

              <button
                type="button"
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
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  isSpeaking
                    ? 'bg-[#991b1b] text-white hover:bg-[#7f1d1d]'
                    : 'bg-gradient-to-r from-[#d4af37] via-[#fbbf24] to-[#d4af37] text-[#181512] hover:brightness-105'
                }`}
              >
                {isSpeaking ? (
                  <Square className="h-3 w-3" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                {isSpeaking ? 'Arrêter la voix' : 'Écouter l’Audioguide'}
              </button>
            </div>

            {/* Editorial Museum Plaque Copy */}
            <p className="mt-4 text-sm leading-relaxed text-[#29221d]">{exhibit.summary}</p>

            {activeKnowledge?.aiSynthesis && (
              <div className="mt-3 rounded-xl border-l-4 border-[#b48a3e] bg-[#ebe2d1]/80 px-4 py-3 text-xs leading-relaxed text-[#3a2e24]">
                <strong className="font-semibold text-[#6e4b13]">
                  Cartel du Conservateur 2046 :{' '}
                </strong>
                {activeKnowledge.aiSynthesis}
              </div>
            )}

            {glitch && (
              <div className="mt-3 rounded-xl border border-[#7f1d1d]/35 bg-[#7f1d1d]/10 px-3.5 py-2.5 text-xs text-[#691414]">
                <span className="font-bold">Indice mémoriel instable :</span> {glitch.clueText}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {exhibit.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-[#c59b45]/50 bg-[#efe7d6] px-2.5 py-0.5 font-mono-tech text-[11px] font-medium text-[#5c4522]"
                >
                  #{t}
                </span>
              ))}
            </div>

            {/* Conservation Anomaly Stamp (CESI Bug dans la Matrice) */}
            <div className="mt-5 border-t border-[#c59b45]/35 pt-4">
              {!reportOpen ? (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#7f1d1d]/40 bg-[#7f1d1d]/10 px-4 py-2 text-xs font-semibold text-[#7f1d1d] transition hover:bg-[#7f1d1d] hover:text-white"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Signaler une anomalie historique (Bug dans la matrice)
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = reportGlitch(exhibit.id, reason || 'Anomalie signalée');
                    setFeedback(
                      res.isCorrect
                        ? `Anomalie confirmée ! +${res.reward} Chrono-Tokens ajoutés à votre carnet.`
                        : 'Signalement consigné au registre de conservation (aucun glitch critique sur cet artefact).'
                    );
                  }}
                  className="space-y-2.5"
                >
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Décrivez l'incohérence observée (date anachronique, plan inversé...)"
                    className="w-full rounded-xl border border-[#b48a3e]/60 bg-white px-3.5 py-2 text-xs text-[#1c1613] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#b48a3e]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-full bg-[#7f1d1d] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#991b1b]"
                    >
                      Consigner l&apos;indice
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="rounded-full border border-stone-300 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-white"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              )}

              {feedback && (
                <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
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
