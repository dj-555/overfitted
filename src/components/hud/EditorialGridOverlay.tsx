'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronRight, Volume2 } from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';

function proxyImg(url: string) {
  if (url.startsWith('data:') || url.startsWith('/')) return url;
  return `/api/image-proxy?url=${encodeURIComponent(url)}`;
}

export function EditorialGridOverlay() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const focusedPlanet = useMuseumStore((s) => s.focusedPlanet);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const selectWallMedia = useMuseumStore((s) => s.selectWallMedia);

  const [carouselIdx, setCarouselIdx] = useState(0);
  const headlineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (headlineRef.current && viewMode === 'hub' && !focusedPlanet) {
      gsap.fromTo(
        headlineRef.current.children,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power3.out' }
      );
    }
  }, [viewMode, focusedPlanet, activeYear]);

  const media = activeKnowledge?.media ?? [];
  const meta = getChamberMeta(activeYear);

  return (
    <>
      {/* Subtle 1px Awwwards Architectural Hairline Gridlines */}
      <div className="pointer-events-none fixed inset-0 z-10 hidden md:block">
        <div className="absolute inset-y-0 left-[9%] w-px bg-white/[0.05]" />
        <div className="absolute inset-y-0 left-[74%] w-px bg-white/[0.05]" />
        <div className="absolute inset-x-0 bottom-[84px] h-px bg-white/[0.05]" />
      </div>

      {/* Editorial Hub Overlay (visible in Galaxy overview when no planet card is open) */}
      {viewMode === 'hub' && !focusedPlanet && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-6 pb-28 pt-20 sm:px-10">
          {/* Top Editorial Briefs */}
          <div className="flex items-start justify-between gap-6">
            <p className="max-w-xs text-xs font-light leading-relaxed text-slate-300/90">
              De l&apos;éveil numérique de 2006 aux horizons solarpunk de 2046, explorez{' '}
              <span className="font-medium text-white">41 Terres-Musées</span> en orbite
              relativiste autour de Gargantua.
            </p>
            <p className="hidden max-w-[230px] text-right text-xs font-light leading-relaxed text-slate-400 lg:block">
              Cliquez sur n&apos;importe quelle planète pour inspecter ses archives NASA &amp;
              Wikipédia et plonger dans sa galerie 3D.
            </p>
          </div>

          {/* Bottom Asymmetric Display Headline + Real-Photo Carousel */}
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div ref={headlineRef} className="max-w-lg space-y-1">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-amber-300/90">
                Exposition 2006–2046 · {meta.planetName}
              </div>
              <h1 className="font-display text-3xl font-light leading-[1.06] text-white/65 sm:text-5xl">
                L&apos;Archive d&apos;une{' '}
                <span className="block font-semibold text-white">Humanité Réinventée</span>
              </h1>
              <div className="pointer-events-auto flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => jumpToYear(activeYear)}
                  className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white hover:text-slate-950"
                >
                  Visiter la Galerie {activeYear}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void narratorEngine.narrateYearOrExhibit({
                      year: activeYear,
                      title: meta.planetName,
                      summary: meta.breakthrough,
                      aiSynthesis: activeKnowledge?.aiSynthesis,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-slate-200 backdrop-blur-md transition hover:bg-white/15"
                >
                  <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                  Audio-Guide
                </button>
              </div>
            </div>

            {/* Bottom-Right Real-Photo Exhibit Carousel ("Suivant >") */}
            {media.length > 0 && (
              <div className="pointer-events-auto hidden flex-col items-end gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => setCarouselIdx((i) => (i + 1) % media.length)}
                  className="flex items-center gap-1 font-mono-tech text-[11px] text-slate-300 transition hover:text-amber-300"
                >
                  Suivant <ChevronRight className="h-3.5 w-3.5" />
                </button>
                <div className="flex gap-2.5">
                  {[0, 1].map((offset) => {
                    const item = media[(carouselIdx + offset) % media.length];
                    if (!item) return null;
                    return (
                      <button
                        key={item.id + offset}
                        type="button"
                        onClick={() => selectWallMedia(item)}
                        className="group relative h-36 w-36 overflow-hidden rounded-xl border border-white/15 bg-slate-950 text-left shadow-2xl transition hover:border-amber-300/60"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={proxyImg(item.imageUrl)}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-2.5">
                          <div className="font-mono-tech text-[9px] uppercase text-amber-300">
                            {item.sourceName} · {item.year}
                          </div>
                          <div className="line-clamp-1 text-[11px] font-medium text-white">
                            {item.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
