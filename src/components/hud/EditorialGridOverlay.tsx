'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Globe2, Volume2 } from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';

const ERA_SLIDES = [
  {
    num: '01',
    year: 2010,
    title: 'Aube Numérique & Science Ouverte (2006–2015)',
    headline: 'Chaque époque révèle une percée humaine.',
  },
  {
    num: '02',
    year: 2022,
    title: 'Explorateurs, Océan & Télescope JWST (2016–2026)',
    headline: 'Des abysses du Namib aux confins de Webb.',
  },
  {
    num: '03',
    year: 2038,
    title: 'Horizon Solarpunk & Fusion (2027–2046)',
    headline: 'Le futur reconstruit depuis Gargantua.',
  },
];

export function EditorialGridOverlay() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const focusedPlanet = useMuseumStore((s) => s.focusedPlanet);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);

  const focusPlanet = useMuseumStore((s) => s.focusPlanet);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const selectWallMedia = useMuseumStore((s) => s.selectWallMedia);

  const [activeSlide, setActiveSlide] = useState(1);
  const [isExploring, setIsExploring] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-hide the first-page editorial text & Bento cards when user zooms/moves mouse in 3D,
  // and reappear gracefully when idle (1.5s)!
  useEffect(() => {
    if (viewMode !== 'hub' || focusedPlanet) {
      setIsExploring(false);
      return;
    }

    const handleActivity = (e: Event) => {
      const target = e.target as HTMLElement | null;
      // Only trigger auto-hide when interacting on the 3D canvas (not clicking HUD buttons)
      if (target && target.tagName !== 'CANVAS') return;

      setIsExploring(true);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        setIsExploring(false);
      }, 1500);
    };

    window.addEventListener('wheel', handleActivity, { passive: true });
    window.addEventListener('pointerdown', handleActivity);
    window.addEventListener('pointermove', handleActivity);

    return () => {
      window.removeEventListener('wheel', handleActivity);
      window.removeEventListener('pointerdown', handleActivity);
      window.removeEventListener('pointermove', handleActivity);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [viewMode, focusedPlanet]);

  if (viewMode !== 'hub' || focusedPlanet) return null;

  const slide = ERA_SLIDES[activeSlide];
  const meta = getChamberMeta(activeYear);
  const media = activeKnowledge?.media ?? [];
  const leadPhoto = media[0];
  const secondPhoto = media[1] ?? media[0];

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-5 pb-24 pt-24 transition-all duration-500 ease-out sm:px-10 ${
        isExploring ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        {/* Bottom-Left: Delta Cafés Expressive Headline + 01 / 02 / 03 Story Switcher */}
        <div className="max-w-xl space-y-5">
          <h1 className="font-display text-4xl font-medium leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] sm:text-5xl">
            {slide.headline}
          </h1>

          {/* 01 · 02 · 03 Horizontal Segmented Progress Bar */}
          <div className="pointer-events-auto grid grid-cols-3 gap-3 pt-1">
            {ERA_SLIDES.map((s, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    setActiveSlide(idx);
                    focusPlanet({ kind: 'year', year: s.year });
                  }}
                  className="group text-left"
                >
                  <div
                    className={`mb-2 h-[2px] w-full transition-all ${
                      active ? 'bg-amber-300' : 'bg-white/20 group-hover:bg-white/45'
                    }`}
                  />
                  <div className="flex items-start gap-2">
                    <span
                      className={`font-mono-tech text-[11px] font-bold ${
                        active ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      {s.num}
                    </span>
                    <span
                      className={`line-clamp-2 text-[11px] leading-snug ${
                        active ? 'font-medium text-white' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {s.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top-Right Under Navbar: Delta Cafés Asymmetric 2x2 Bento Card Cluster */}
        <div
          className={`pointer-events-auto fixed right-5 top-24 z-20 hidden w-full max-w-[390px] flex-col gap-2.5 transition-all duration-500 ease-out sm:right-8 lg:flex ${
            isExploring ? '-translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-2.5">
              {/* Top Pill Link */}
              <button
                type="button"
                onClick={() => jumpToYear(activeYear)}
                className="flex items-center justify-between rounded-xl border border-white/15 bg-[#120b0a]/85 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xl transition hover:border-amber-300/60 hover:bg-white hover:text-slate-950"
              >
                <span>Musée {activeYear}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              {/* Square Artifact Card */}
              <button
                type="button"
                onClick={() => jumpToYear(activeYear)}
                className="group relative flex h-32 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#120b0a]/85 p-3.5 text-left backdrop-blur-xl transition hover:border-amber-300/60"
              >
                <div className="flex items-center justify-between">
                  <span className="truncate font-mono-tech text-[10px] text-amber-300">
                    {meta.planetName}
                  </span>
                  <Globe2 className="h-4 w-4 shrink-0 text-cyan-300" />
                </div>
                <div>
                  <div className="line-clamp-2 text-xs font-semibold text-white">
                    {meta.breakthrough}
                  </div>
                  <div className="mt-0.5 font-mono-tech text-[10px] text-slate-400">
                    {meta.timeDilation}
                  </div>
                </div>
              </button>
            </div>

            {/* Tall Live NASA / Wikipedia Photo Card */}
            <button
              type="button"
              onClick={() => leadPhoto && selectWallMedia(leadPhoto)}
              className="group relative h-[180px] overflow-hidden rounded-2xl border border-white/15 bg-slate-950 text-left backdrop-blur-xl transition hover:border-amber-300/60"
            >
              {leadPhoto ? (
                <MuseumSafeImage
                  src={leadPhoto.imageUrl}
                  alt={leadPhoto.title}
                  year={activeYear}
                  sourceName={leadPhoto.sourceName}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <MuseumSafeImage
                  src={null}
                  alt={meta.breakthrough}
                  year={activeYear}
                  sourceName="ARCHIVE"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3">
                <div className="font-mono-tech text-[9px] uppercase text-amber-300">
                  {leadPhoto?.sourceName ?? 'ARCHIVE'} · {activeYear}
                </div>
                <div className="line-clamp-1 text-xs font-semibold text-white">
                  {leadPhoto?.title ?? meta.breakthrough}
                </div>
              </div>
            </button>
          </div>

          {/* Wide History & Voice Card */}
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#120b0a]/85 p-3 backdrop-blur-xl">
            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10">
              <MuseumSafeImage
                src={secondPhoto?.imageUrl}
                alt={secondPhoto?.title ?? meta.planetName}
                year={activeYear}
                sourceName={secondPhoto?.sourceName}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <Link
                href="/chronique"
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-white hover:text-amber-300"
              >
                Chronique 2006–2046 →
              </Link>
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-300">
                {activeKnowledge?.aiSynthesis || meta.breakthrough}
              </p>
            </div>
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
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/15 text-amber-300 transition hover:bg-amber-400 hover:text-slate-950"
              title="Écouter l'audioguide"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
