'use client';

import { Compass, ExternalLink, Globe2, Orbit, Sparkles, X } from 'lucide-react';
import { getChamberMeta } from '@/lib/catalog';
import { getHistoryEventsForYear } from '@/lib/history';
import { useMuseumStore } from '@/store/useMuseumStore';
import { MuseumSafeImage } from '@/components/ui/museum-safe-image';

export function PlanetTelemetryCard() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const focusedPlanet = useMuseumStore((s) => s.focusedPlanet);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const loadingKnowledge = useMuseumStore((s) => s.loadingKnowledge);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);

  const focusPlanet = useMuseumStore((s) => s.focusPlanet);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const enterCasino3D = useMuseumStore((s) => s.enterCasino3D);

  if (viewMode !== 'hub' || !focusedPlanet) return null;

  const isWing = focusedPlanet.kind === 'wing';
  const year = isWing ? (focusedPlanet.wing === 'explorer' ? 2018 : 2020) : focusedPlanet.year;
  const meta = getChamberMeta(year);

  const title = isWing
    ? focusedPlanet.wing === 'explorer'
      ? 'Planète Namib · Aile II (2018)'
      : 'Planète Océan · Aile III (2020)'
    : meta.planetName;

  const subtitle = isWing
    ? focusedPlanet.wing === 'explorer'
      ? 'Sujet 2018 — Stéphane Lévin · Survie Extrême'
      : 'Sujet 2020 — Surfrider Foundation · Littoral Citoyen'
    : meta.tagline;

  const leadMedia = activeKnowledge?.media?.[0];
  const isLocked2046 = !isWing && year === 2046 && !unlocked2046;
  const yearEvents = !isWing ? getHistoryEventsForYear(year) : [];

  return (
    <aside className="pointer-events-auto fixed right-4 top-20 z-40 flex max-h-[calc(100dvh-11.5rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#050811]/90 p-4 sm:p-5 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl transition-all">
      <button
        type="button"
        onClick={() => focusPlanet(null)}
        aria-label="Dézoomer"
        className="absolute right-4 top-4 z-10 rounded-full border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/15"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Header Telemetry (Pinned) */}
      <div className="shrink-0">
        <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-amber-300">
          <Orbit className="h-3.5 w-3.5" />
          <span>Télémétrie Planétaire · {year}</span>
        </div>

        <h2 className="mt-1 pr-7 font-display text-lg sm:text-xl font-bold text-white leading-tight">
          {title}
        </h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>

      {/* Scrollable Middle Content */}
      <div className="mt-3 flex-1 min-h-0 space-y-3 overflow-y-auto pr-1">
        {/* Live API Photo Preview */}
        <div className="relative h-28 sm:h-32 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
          {leadMedia ? (
            <>
              <MuseumSafeImage
                src={leadMedia.imageUrl}
                alt={leadMedia.title}
                year={year}
                sourceName={leadMedia.sourceName}
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent px-3 py-2">
                <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-amber-200">
                  API LIVE · {leadMedia.sourceName}
                </span>
                {leadMedia.sourceUrl && (
                  <a
                    href={leadMedia.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-[10px] text-cyan-300 hover:underline"
                  >
                    Source <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center font-mono-tech text-xs text-slate-400">
              {loadingKnowledge ? 'Synchronisation NASA / Wikipédia...' : meta.breakthrough}
            </div>
          )}
        </div>

        {/* Astrophysical & Historical Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
            <div className="text-[10px] text-slate-400">Orbite Gargantua</div>
            <div className="font-mono-tech font-bold text-cyan-300">{meta.orbitRadius} UA-g</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
            <div className="text-[10px] text-slate-400">Dilatation Temporelle</div>
            <div className="font-mono-tech font-bold text-amber-300">
              {meta.timeDilation.split(' ')[0]}
            </div>
          </div>
        </div>

        {/* Compact 01 · 02 · 03 Events List with Mini Thumbnails */}
        {yearEvents.length > 0 ? (
          <div className="space-y-1.5">
            <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Les 3 Grands Événements ({year})
            </div>
            {yearEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-1.5"
              >
                <div className="h-9 w-12 shrink-0 overflow-hidden rounded-lg">
                  <MuseumSafeImage
                    src={ev.image?.url}
                    alt={ev.title}
                    year={year}
                    sourceName={ev.image?.credit}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-mono-tech text-[9px] text-cyan-300">
                    0{ev.slot} · {ev.kind === 'real' ? 'ARCHIVE RÉELLE' : 'PROJECTION 2046'}
                  </div>
                  <div className="truncate text-[11px] font-semibold text-white">{ev.title}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="line-clamp-3 text-xs leading-relaxed text-slate-200">
            {activeKnowledge?.aiSynthesis || leadMedia?.description || meta.breakthrough}
          </p>
        )}

        {/* Live Open-Meteo Telemetry Strip for Wings II & III */}
        {activeKnowledge?.telemetry && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-2">
            {activeKnowledge.telemetry.metrics.slice(0, 2).map((m) => (
              <div key={m.label} className="text-[11px]">
                <span className="text-slate-400">{m.label}: </span>
                <span className="font-mono-tech font-bold text-cyan-200">
                  {m.value} {m.unit}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Primary Action: Pinned Footer — Always Visible & Clickable */}
      <div className="mt-3 flex shrink-0 flex-col gap-2 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => {
            if (isWing) enterWing(focusedPlanet.wing);
            else jumpToYear(year);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.35)] transition hover:brightness-110"
        >
          <Globe2 className="h-4 w-4" />
          Plonger via le Trou Noir (Musée 3D)
        </button>

        {isLocked2046 && (
          <button
            type="button"
            onClick={enterCasino3D}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/30"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Débloquer VIP 2046 au Casino 3D
          </button>
        )}

        <button
          type="button"
          onClick={() => focusPlanet(null)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
        >
          <Compass className="h-3.5 w-3.5" />
          Vue d&apos;ensemble de la Galaxie
        </button>
      </div>
    </aside>
  );
}
