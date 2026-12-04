'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Compass,
  ExternalLink,
  Landmark,
  Lightbulb,
  Lock,
  Sparkles,
  Square,
  Volume2,
  ZoomIn,
} from 'lucide-react';
import { getExhibitsForYear, MATRIX_GLITCHES } from '@/lib/catalog';
import { getHistoryEventById, HISTORY_CATEGORY_LABELS } from '@/lib/history';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import type { HistoryImage } from '@/types/history';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';
import { AnimatedMetricValue } from '@/components/ui/animated-counter';
import { ImageLightboxModal } from '@/components/modals/ImageLightboxModal';

export function ExhibitModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const selectedExhibitId = useMuseumStore((s) => s.selectedExhibitId);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const collectedExhibitIds = useMuseumStore((s) => s.collectedExhibitIds);
  const favoriteEventIds = useMuseumStore((s) => s.favoriteEventIds);

  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const reportGlitch = useMuseumStore((s) => s.reportGlitch);
  const toggleFavoriteEvent = useMuseumStore((s) => s.toggleFavoriteEvent);

  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    return narratorEngine.subscribe((speaking) => setIsSpeaking(speaking));
  }, []);

  if (activeModal !== 'exhibit' || !selectedExhibitId) return null;

  const allPool = [...exhibits, ...getExhibitsForYear(activeYear, exhibits)];
  const exhibit = allPool.find((e) => e.id === selectedExhibitId);
  if (!exhibit) return null;

  const hist = getHistoryEventById(exhibit.id);
  const isLocked = Boolean(exhibit.vipLocked && !unlocked2046);
  const glitch = MATRIX_GLITCHES.find((g) => g.exhibitId === exhibit.id);
  const isCollected = collectedExhibitIds.includes(exhibit.id);
  const isFavorite = favoriteEventIds.includes(exhibit.id);
  const leadMedia = activeKnowledge?.media?.[0];

  const allImages: HistoryImage[] = hist?.image
    ? [hist.image, ...hist.gallery]
    : exhibit.imageUrl
      ? [
          {
            url: exhibit.imageUrl,
            fallbackUrls: [],
            alt: exhibit.title,
            credit: exhibit.sourceName ?? 'Archive ChronoMusée',
            license: 'Archive documentaire',
            sourceUrl: exhibit.sourceUrl ?? 'https://images.nasa.gov',
          },
        ]
      : leadMedia
        ? [
            {
              url: leadMedia.imageUrl,
              fallbackUrls: [],
              alt: leadMedia.title,
              credit: leadMedia.sourceName,
              license: 'Archive documentaire',
              sourceUrl: leadMedia.sourceUrl ?? 'https://images.nasa.gov',
            },
          ]
        : [];

  const heroImage = allImages[0];
  const paragraphs = (hist?.story ?? exhibit.summary).split(/\n\n+/).filter(Boolean);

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
    setLightboxIndex(null);
    selectExhibit(null);
  };

  return (
    <>
      <Dialog open={true} onOpenChange={(open) => !open && close()}>
        <DialogContent className="max-w-3xl">
          {/* Top Brushed-Gold Curatorial Crest */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c59b45]/35 pb-3 pr-10">
            <div className="flex items-center gap-2 font-mono-tech text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a621c]">
              <Landmark className="h-3.5 w-3.5 text-[#b48a3e]" />
              <span>Collection Permanente · ChronoMusée 2046</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-[#b48a3e]/60 bg-[#efe6d2] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#6e4b13]">
                {exhibit.year} · {hist ? HISTORY_CATEGORY_LABELS[hist.category] : wingLabel}
              </span>
              {hist && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${
                    hist.kind === 'real'
                      ? 'border-emerald-700/35 bg-emerald-900/10 text-emerald-800'
                      : 'border-violet-700/35 bg-violet-900/10 text-violet-900'
                  }`}
                >
                  {hist.kind === 'real' ? 'ARCHIVE RÉELLE' : 'PROJECTION 2046'}
                </span>
              )}
              {isCollected && (
                <span className="rounded-full border border-emerald-700/35 bg-emerald-900/10 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-800">
                  ✓ Capturée
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleFavoriteEvent(exhibit.id)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold transition ${
                  isFavorite
                    ? 'border-[#991b1b] bg-[#991b1b] text-white'
                    : 'border-[#b48a3e]/50 bg-white/60 text-[#6e4b13] hover:bg-[#efe6d2]'
                }`}
                aria-label="Ajouter aux favoris"
              >
                <Bookmark className="h-3 w-3" />
                {isFavorite ? 'Favori' : 'Sauver'}
              </button>
            </div>
          </div>

          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#1a1512] text-balance">
            {exhibit.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-[#7c5318]">{hist?.hook ?? exhibit.subtitle}</p>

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
              {/* Hero 16:10 Gold Passe-Partout Frame (Clickable for Full-Screen Lightbox) */}
              {heroImage && (
                <div className="mt-4 rounded-2xl border-2 border-[#c59b45]/75 bg-[#e9e0cf] p-2.5 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#b48a3e]/40 bg-[#14110f] text-left"
                  >
                    <MuseumSafeImage
                      src={heroImage.url}
                      alt={heroImage.alt}
                      year={exhibit.year}
                      sourceName={heroImage.credit}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full border border-[#c59b45]/70 bg-[#14110f]/85 px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[#fef3c7] opacity-90 transition group-hover:opacity-100">
                      <ZoomIn className="h-3 w-3" /> Agrandir
                    </span>
                  </button>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
                    <span className="font-mono-tech text-[10px] font-bold text-[#6e4b13]">
                      Crédit : {heroImage.credit} · Licence : {heroImage.license}
                    </span>
                    <a
                      href={heroImage.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-[10px] font-bold text-[#7f1d1d] hover:underline"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Prof. Chronos Audio Console */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c59b45]/70 bg-[#1c1613] px-4 py-3 text-[#faf6ef] shadow-md">
                <div className="flex items-center gap-3 text-xs">
                  <ProfessorAvatar size={46} />
                  <div>
                    <div className="font-semibold text-[#fef3c7]">
                      Prof. Chronos — Cours &amp; Audioguide IA
                    </div>
                    <div className="text-[11px] text-[#cfc5b6]">
                      {isSpeaking
                        ? 'Narration en cours...'
                        : `Écouter la présentation de l'événement (${exhibit.year})`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) {
                      narratorEngine.stop();
                    } else {
                      narratorEngine.speak(
                        hist?.narration ?? `${exhibit.title}, ${exhibit.year}. ${exhibit.summary}`
                      );
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                    isSpeaking
                      ? 'bg-[#991b1b] text-white hover:bg-[#7f1d1d]'
                      : 'bg-gradient-to-r from-[#d4af37] via-[#fbbf24] to-[#d4af37] text-[#181512] hover:brightness-105'
                  }`}
                >
                  {isSpeaking ? <Square className="h-3 w-3" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {isSpeaking ? 'Arrêter la voix' : 'Écouter Prof. Chronos'}
                </button>
              </div>

              {/* 3-Paragraph Story */}
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#29221d]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {/* Key Facts Grid with Animated Count-Up Numbers */}
              {hist && hist.keyFacts.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {hist.keyFacts.map((kf) => (
                    <div
                      key={kf.label}
                      className="rounded-xl border border-[#c59b45]/45 bg-[#ebe2d1]/75 p-3"
                    >
                      <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#7c5318]">
                        {kf.label}
                      </div>
                      <div className="mt-0.5 font-display text-sm font-bold text-[#1a1512]">
                        <AnimatedMetricValue value={kf.value} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Did You Know + Legacy to 2046 */}
              {hist && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#b48a3e]/40 bg-[#f6efe2] p-3.5 text-xs leading-relaxed text-[#3a2e24]">
                    <div className="mb-1 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#8a621c]">
                      <Lightbulb className="h-3.5 w-3.5" /> Le saviez-vous ?
                    </div>
                    {hist.didYouKnow}
                  </div>
                  <div className="rounded-xl border border-[#7f1d1d]/25 bg-[#f3e8e4] p-3.5 text-xs leading-relaxed text-[#3a2424]">
                    <div className="mb-1 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#7f1d1d]">
                      <Compass className="h-3.5 w-3.5" /> Héritage vers 2046
                    </div>
                    {hist.legacy}
                  </div>
                </div>
              )}

              {/* Gallery Strip (Clickable for Lightbox) */}
              {allImages.length > 1 && (
                <div className="mt-4">
                  <div className="mb-2 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#7c5318]">
                    Galerie iconographique ({allImages.length} planches vérifiées)
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {allImages.map((img, i) => (
                      <button
                        key={img.url + i}
                        type="button"
                        onClick={() => setLightboxIndex(i)}
                        className="group overflow-hidden rounded-xl border border-[#c59b45]/60 bg-[#14110f] text-left"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden">
                          <MuseumSafeImage
                            src={img.url}
                            alt={img.alt}
                            year={exhibit.year}
                            sourceName={img.credit}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="truncate bg-[#efe6d2] px-2 py-1 font-mono-tech text-[9px] font-semibold text-[#6e4b13]">
                          {img.credit}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Verified Sources */}
              {hist && hist.sources.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#c59b45]/30 pt-3">
                  <span className="font-mono-tech text-[10px] font-bold uppercase text-[#7c5318]">
                    Références :
                  </span>
                  {hist.sources.map((s) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#b48a3e]/45 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#7f1d1d] hover:bg-[#efe6d2]"
                    >
                      {s.name} <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}

              {glitch && (
                <div className="mt-3 rounded-xl border border-[#7f1d1d]/35 bg-[#7f1d1d]/10 px-3.5 py-2.5 text-xs text-[#691414]">
                  <span className="font-bold">Indice mémoriel instable :</span> {glitch.clueText}
                </div>
              )}

              {/* Conservation Anomaly Stamp (CESI Bug dans la Matrice) */}
              <div className="mt-4 border-t border-[#c59b45]/35 pt-4">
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

      <ImageLightboxModal
        images={allImages}
        initialIndex={lightboxIndex ?? 0}
        title={exhibit.title}
        year={exhibit.year}
        open={lightboxIndex !== null}
        onClose={() => setLightboxIndex(null)}
      />
    </>
  );
}
