'use client';

import { ALL_YEAR_CHAMBERS, getExhibitsForYear } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';

export function Fallback2DView() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const selectExhibit = useMuseumStore((s) => s.selectExhibit);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);

  const yearExhibits = getExhibitsForYear(activeYear, exhibits);
  const wing2 = exhibits.filter((e) => e.wing === 'explorer');
  const wing3 = exhibits.filter((e) => e.wing === 'ocean');

  return (
    <main className="min-h-screen bg-[#03050a] px-4 pb-24 pt-24 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="rounded-2xl border border-cyan-400/25 bg-slate-900/60 p-6">
          <h1 className="font-display text-2xl font-bold text-amber-300">
            ChronoMusée 2046 — Mode Lecture Accessible (2D)
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Navigation complète sans WebGL pour lecteurs d&apos;écran et appareils à faible GPU.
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
              Aile II · Explorateurs (2018)
            </button>
            <button
              type="button"
              onClick={() => enterWing('ocean')}
              className="rounded-xl border border-cyan-400/40 px-3 py-2 text-xs text-cyan-200"
            >
              Aile III · Océan (2020)
            </button>
          </div>
        </div>

        {/* 41-Year Grid */}
        <section>
          <h2 className="font-display text-lg font-bold text-white">
            Ligne Temporelle (2006–2046)
          </h2>
          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {ALL_YEAR_CHAMBERS.map((c) => (
              <button
                key={c.year}
                type="button"
                onClick={() => jumpToYear(c.year)}
                className={`rounded-lg border px-2 py-1.5 font-mono-tech text-xs transition ${
                  activeYear === c.year
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200 font-bold'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {c.year}
              </button>
            ))}
          </div>
        </section>

        {/* Active Year Exhibits */}
        <section>
          <h2 className="font-display text-lg font-bold text-white">
            Artefacts — Année {activeYear}
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
              Aile III · Océan & Surfeurs Citoyens (2020)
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
