'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Search,
  Sparkles,
  Square,
  Volume2,
  ZoomIn,
} from 'lucide-react';
import {
  ALL_HISTORY_EVENTS,
  HISTORY_CATEGORY_LABELS,
} from '@/lib/history';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import type { HistoricalEvent, HistoryCategory, HistoryImage } from '@/types/history';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';
import { ImageLightboxModal } from '@/components/modals/ImageLightboxModal';

const CATEGORIES = Object.keys(HISTORY_CATEGORY_LABELS) as HistoryCategory[];

export default function ChroniquePage() {
  const favoriteEventIds = useMuseumStore((s) => s.favoriteEventIds);
  const readEventIds = useMuseumStore((s) => s.readEventIds);
  const hydrate = useMuseumStore((s) => s.hydrate);
  const toggleFavoriteEvent = useMuseumStore((s) => s.toggleFavoriteEvent);
  const markEventRead = useMuseumStore((s) => s.markEventRead);

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<HistoryCategory | 'all' | 'favorites'>('all');
  const [activeYear, setActiveYear] = useState<number>(2006);
  const [selectedEvent, setSelectedEvent] = useState<HistoricalEvent | null>(null);
  const [lightboxData, setLightboxData] = useState<{
    images: HistoryImage[];
    index: number;
    title: string;
    year: number;
  } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    void hydrate();
    return narratorEngine.subscribe((s) => setIsSpeaking(s));
  }, [hydrate]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return ALL_HISTORY_EVENTS.filter((ev) => {
      if (selectedCat === 'favorites' && !favoriteEventIds.includes(ev.id)) return false;
      if (selectedCat !== 'all' && selectedCat !== 'favorites' && ev.category !== selectedCat) {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.hook.toLowerCase().includes(q) ||
        ev.story.toLowerCase().includes(q) ||
        String(ev.year).includes(q) ||
        ev.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCat, favoriteEventIds]);

  const groupedByYear = useMemo(() => {
    const map = new Map<number, HistoricalEvent[]>();
    for (const ev of filtered) {
      const list = map.get(ev.year) ?? [];
      list.push(ev);
      map.set(ev.year, list);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-[#1c1613]">
      {/* Sticky Museum Editorial Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#c59b45]/40 bg-[#fdfbf7]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c59b45]/60 bg-[#1c1613] px-4 py-1.5 text-xs font-bold text-[#fef3c7] transition hover:bg-[#332721]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Musée 3D
            </Link>
            <div>
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a621c]">
                CHRONOMUSÉE 2046 · ARCHIVES COMPLÈTES
              </div>
              <h1 className="font-display text-lg font-bold tracking-tight sm:text-xl">
                Chronique 2006–2046 — Les 3 Grands Événements par Année
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full border border-[#c59b45]/50 bg-[#efe6d2] px-3 py-1 font-mono-tech font-bold text-[#6e4b13]">
              {readEventIds.length} / 123 lus
            </span>
            <span className="rounded-full border border-[#991b1b]/35 bg-[#991b1b]/10 px-3 py-1 font-mono-tech font-bold text-[#7f1d1d]">
              {favoriteEventIds.length} favoris
            </span>
          </div>
        </div>

        {/* Search + Category Filter Chips */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 border-t border-[#c59b45]/20 px-4 py-2.5 sm:px-8">
          <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a621c]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une année, un nom, un thème..."
              className="w-full rounded-full border border-[#c59b45]/50 bg-white py-1.5 pl-9 pr-3 text-xs text-[#1c1613] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#b48a3e]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCat('all')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedCat === 'all'
                  ? 'bg-[#1c1613] text-[#fef3c7]'
                  : 'border border-[#c59b45]/45 bg-white text-[#5c4522] hover:bg-[#efe6d2]'
              }`}
            >
              Tous ({ALL_HISTORY_EVENTS.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedCat('favorites')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedCat === 'favorites'
                  ? 'bg-[#991b1b] text-white'
                  : 'border border-[#c59b45]/45 bg-white text-[#7f1d1d] hover:bg-[#efe6d2]'
              }`}
            >
              <Bookmark className="h-3 w-3" />
              Favoris ({favoriteEventIds.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  selectedCat === cat
                    ? 'bg-[#b48a3e] text-white'
                    : 'border border-[#c59b45]/45 bg-white text-[#5c4522] hover:bg-[#efe6d2]'
                }`}
              >
                {HISTORY_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content: Sticky Year Rail + Asymmetric Bento Grid */}
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-8">
        {/* Sticky Year Rail */}
        <aside className="hidden w-24 shrink-0 lg:block">
          <div className="sticky top-36 max-h-[75vh] space-y-1 overflow-y-auto pr-2">
            {groupedByYear.map(([yr]) => (
              <a
                key={yr}
                href={`#year-${yr}`}
                onClick={() => setActiveYear(yr)}
                className={`block rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold transition ${
                  activeYear === yr
                    ? 'bg-[#1c1613] text-[#fbbf24]'
                    : 'text-[#7c5318] hover:bg-[#efe6d2]'
                }`}
              >
                {yr}
              </a>
            ))}
          </div>
        </aside>

        {/* Years Feed */}
        <main className="min-w-0 flex-1 space-y-14">
          {groupedByYear.length === 0 ? (
            <div className="rounded-3xl border border-[#c59b45]/45 bg-white/80 p-10 text-center">
              <p className="font-display text-lg font-bold">Aucun événement trouvé</p>
              <p className="mt-1 text-xs text-stone-600">
                Essayez un autre mot-clé ou réinitialisez les filtres.
              </p>
            </div>
          ) : (
            groupedByYear.map(([yr, events]) => (
              <section key={yr} id={`year-${yr}`} className="scroll-mt-36">
                <div className="mb-4 flex items-baseline justify-between border-b border-[#c59b45]/40 pb-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-3xl font-bold tracking-tight text-[#1c1613]">
                      {yr}
                    </span>
                    <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#8a621c]">
                      {yr <= 2026 ? 'Archive Historique' : 'Horizon Prospectif 2046'}
                    </span>
                  </div>
                  <Link
                    href={`/?year=${yr}`}
                    className="font-mono-tech text-[11px] font-bold text-[#7f1d1d] hover:underline"
                  >
                    Visiter Terre-{yr} en 3D →
                  </Link>
                </div>

                {/* Asymmetric Bento: 1 Large + 2 Medium */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {events.map((ev, idx) => {
                    const isLead = idx === 0 && events.length === 3;
                    const fav = favoriteEventIds.includes(ev.id);
                    const read = readEventIds.includes(ev.id);
                    return (
                      <article
                        key={ev.id}
                        className={`group flex flex-col overflow-hidden rounded-3xl border-2 border-[#c59b45]/60 bg-[#fdfbf7] shadow-sm transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-xl ${
                          isLead ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
                        }`}
                      >
                        <div
                          onClick={() => {
                            if (ev.image) {
                              setLightboxData({
                                images: [ev.image, ...ev.gallery],
                                index: 0,
                                title: ev.title,
                                year: ev.year,
                              });
                            }
                          }}
                          className={`relative cursor-pointer overflow-hidden bg-[#14110f] ${
                            isLead ? 'aspect-[16/10] md:col-span-6 md:aspect-auto md:min-h-[260px]' : 'aspect-[16/10]'
                          }`}
                        >
                          <MuseumSafeImage
                            src={ev.image?.url}
                            alt={ev.image?.alt ?? ev.title}
                            year={ev.year}
                            sourceName={ev.image?.credit}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                          />
                          <span className="absolute bottom-2 left-2 z-20 rounded-full bg-[#14110f]/80 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#fef3c7]">
                            0{ev.slot} · {HISTORY_CATEGORY_LABELS[ev.category]}
                          </span>
                          <span className="absolute right-2 top-2 z-20 rounded-full bg-[#14110f]/80 p-1.5 text-[#fef3c7] opacity-0 transition group-hover:opacity-100">
                            <ZoomIn className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        <div className={`flex flex-1 flex-col justify-between p-5 ${isLead ? 'md:col-span-6' : ''}`}>
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${
                                  ev.kind === 'real'
                                    ? 'bg-emerald-900/10 text-emerald-800'
                                    : 'bg-violet-900/10 text-violet-900'
                                }`}
                              >
                                {ev.kind === 'real' ? 'ARCHIVE RÉELLE' : 'PROJECTION 2046'}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {read && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700">
                                    <CheckCircle2 className="h-3 w-3" /> Lu
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleFavoriteEvent(ev.id)}
                                  className={`rounded-full p-1.5 transition ${
                                    fav
                                      ? 'bg-[#991b1b] text-white'
                                      : 'bg-[#efe6d2] text-[#6e4b13] hover:bg-[#e2d4b5]'
                                  }`}
                                  aria-label="Sauver dans les favoris"
                                >
                                  <Bookmark className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <h2 className="mt-2 font-display text-lg font-bold leading-snug text-[#1a1512]">
                              {ev.title}
                            </h2>
                            <p className="mt-1 text-xs font-medium text-[#7c5318]">{ev.hook}</p>
                            <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#3a2e24]">
                              {ev.story}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#c59b45]/25 pt-3">
                            <button
                              type="button"
                              onClick={() => {
                                markEventRead(ev.id);
                                setSelectedEvent(ev);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#1c1613] px-3.5 py-1.5 text-xs font-bold text-[#fef3c7] hover:bg-[#332721]"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-[#fbbf24]" />
                              Lire le dossier complet
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (isSpeaking) narratorEngine.stop();
                                else narratorEngine.speak(ev.narration);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-[#c59b45]/60 bg-[#efe6d2] px-3 py-1.5 text-xs font-bold text-[#5c4522] hover:bg-[#e5d6b6]"
                            >
                              {isSpeaking ? (
                                <Square className="h-3 w-3" />
                              ) : (
                                <Volume2 className="h-3.5 w-3.5" />
                              )}
                              Voix
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </main>
      </div>

      {/* Inline Full Story Reader Modal for Chronique Page */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d0a08]/75 p-4 backdrop-blur-md">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-[#c59b45]/80 bg-[#fdfbf7] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-[#c59b45]/35 pb-3">
              <span className="font-mono-tech text-xs font-bold text-[#8a621c]">
                {selectedEvent.year} · {HISTORY_CATEGORY_LABELS[selectedEvent.category]}
              </span>
              <button
                type="button"
                onClick={() => {
                  narratorEngine.stop();
                  setSelectedEvent(null);
                }}
                className="rounded-full bg-[#1c1613] px-3 py-1 text-xs font-bold text-[#fef3c7]"
              >
                Fermer
              </button>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">{selectedEvent.title}</h2>
            <p className="mt-1 text-sm font-medium text-[#7c5318]">{selectedEvent.hook}</p>

            {selectedEvent.image && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-[#c59b45]/60 bg-[#14110f]">
                <div className="aspect-[16/10] w-full">
                  <MuseumSafeImage
                    src={selectedEvent.image.url}
                    alt={selectedEvent.image.alt}
                    year={selectedEvent.year}
                    sourceName={selectedEvent.image.credit}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex justify-between bg-[#efe6d2] px-3 py-1.5 font-mono-tech text-[10px] font-bold text-[#6e4b13]">
                  <span>
                    Crédit : {selectedEvent.image.credit} · {selectedEvent.image.license}
                  </span>
                  <a
                    href={selectedEvent.image.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#7f1d1d] hover:underline"
                  >
                    Source ↗
                  </a>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#1c1613] p-3 text-[#fef3c7]">
              <div className="flex items-center gap-2.5 text-xs">
                <ProfessorAvatar size={40} />
                <span>Prof. Chronos · Explication vocale</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) narratorEngine.stop();
                  else narratorEngine.speak(selectedEvent.narration);
                }}
                className="rounded-full bg-[#fbbf24] px-3.5 py-1.5 text-xs font-bold text-[#14110f]"
              >
                {isSpeaking ? 'Arrêter' : 'Écouter'}
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#29221d]">
              {selectedEvent.story.split(/\n\n+/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {selectedEvent.keyFacts.map((kf) => (
                <div key={kf.label} className="rounded-xl bg-[#efe6d2] p-2.5 text-xs">
                  <div className="font-mono-tech text-[10px] font-bold text-[#7c5318]">
                    {kf.label}
                  </div>
                  <div className="font-bold">{kf.value}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {selectedEvent.sources.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[#c59b45]/50 px-3 py-1 text-xs font-semibold text-[#7f1d1d]"
                >
                  {s.name} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {lightboxData && (
        <ImageLightboxModal
          images={lightboxData.images}
          initialIndex={lightboxData.index}
          title={lightboxData.title}
          year={lightboxData.year}
          open={true}
          onClose={() => setLightboxData(null)}
        />
      )}
    </div>
  );
}
