'use client';

import { ALL_YEAR_CHAMBERS, getChamberMeta, getExhibitsForYear } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function Fallback2DView() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);

  const meta = getChamberMeta(activeYear);
  const yearExhibits = getExhibitsForYear(activeYear, exhibits);
  const wing2 = exhibits.filter((e) => e.wing === 'explorer');
  const wing3 = exhibits.filter((e) => e.wing === 'ocean');

  return (
    <main className="min-h-screen bg-[#03050a] px-4 pb-28 pt-24 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="rounded-3xl border border-cyan-400/25 bg-slate-900/65 p-6">
          <h1 className="font-display text-2xl font-bold text-amber-300">
            ChronoMusée 2046 v2 — Mode Lecture Accessible (2D)
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Navigation complète des 41 Terres (2006–2046), imagerie NASA/Wikipédia en direct et
            capteurs Open-Meteo sans WebGL.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveModal('casino')}
              className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              Ouvrir Le Casino des Époques
            </button>
            <button
              type="button"
              onClick={() => enterWing('explorer')}
              className="rounded-xl border border-amber-400/40 px-3 py-2 text-xs text-amber-200"
            >
              Planète Namib · Explorateurs (2018)
            </button>
            <button
              type="button"
              onClick={() => enterWing('ocean')}
              className="rounded-xl border border-cyan-400/40 px-3 py-2 text-xs text-cyan-200"
            >
              Planète Océan · Surfrider (2020)
            </button>
          </div>
        </div>

        {/* 41-Earth Grid */}
        <section>
          <h2 className="font-display text-lg font-bold text-white">
            Galaxie des 41 Terres (2006–2046)
          </h2>
          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {ALL_YEAR_CHAMBERS.map((c) => (
              <button
                key={c.year}
                type="button"
                onClick={() => jumpToYear(c.year)}
                className={`rounded-lg border px-2 py-1.5 font-mono-tech text-xs transition ${
                  activeYear === c.year
                    ? 'border-amber-400 bg-amber-400/20 font-bold text-amber-200'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {c.year}
              </button>
            ))}
          </div>
        </section>

        {/* Live Enriched Media from NASA / Wikipedia */}
        {activeKnowledge && activeKnowledge.media.length > 0 && (
          <section>
            <h2 className="font-display text-lg font-bold text-white">
              Archives Visuelles Live — {meta.planetName} ({activeYear})
            </h2>
            {activeKnowledge.aiSynthesis && (
              <p className="mt-1 text-xs text-cyan-200">{activeKnowledge.aiSynthesis}</p>
            )}
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {activeKnowledge.media.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="overflow-hidden rounded-2xl border border-white/15 bg-slate-900/75"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      m.imageUrl.startsWith('data:') || m.imageUrl.startsWith('/')
                        ? m.imageUrl
                        : `/api/image-proxy?url=${encodeURIComponent(m.imageUrl)}`
                    }
                    alt={m.title}
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-3">
                    <div className="font-mono-tech text-[10px] text-amber-300">
                      SOURCE : {m.sourceName}
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-white">{m.title}</div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{m.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Active Year Exhibits */}
        <section>
          <h2 className="font-display text-lg font-bold text-white">
            Artefacts du Musée — Terre-{activeYear}
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {yearExhibits.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => selectExhibit(ex.id)}
                className="rounded-2xl border border-white/15 bg-slate-900/70 p-4 text-left transition hover:border-amber-300/50"
              >
                <div className="font-mono-tech text-xs text-amber-300">{ex.year}</div>
                <div className="font-display text-base font-bold text-white">{ex.title}</div>
                <p className="mt-1 text-xs text-slate-300">{ex.summary}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Wing II & III */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-400/25 bg-slate-900/50 p-4">
            <h3 className="font-display text-base font-bold text-amber-300">
              Aile II · Explorateurs Extrêmes (2018)
            </h3>
            <div className="mt-3 space-y-2">
              {wing2.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExhibit(ex.id)}
                  className="block w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left text-xs hover:bg-white/10"
                >
                  <div className="font-bold text-white">{ex.title}</div>
                  <div className="text-slate-400">{ex.subtitle}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-400/25 bg-slate-900/50 p-4">
            <h3 className="font-display text-base font-bold text-cyan-300">
              Aile III · Océan &amp; Surfeurs Citoyens (2020)
            </h3>
            <div className="mt-3 space-y-2">
              {wing3.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => selectExhibit(ex.id)}
                  className="block w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left text-xs hover:bg-white/10"
                >
                  <div className="font-bold text-white">{ex.title}</div>
                  <div className="text-slate-400">{ex.subtitle}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
