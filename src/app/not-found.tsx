'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Orbit, Sparkles } from 'lucide-react';
import { useMuseumStore } from '@/store/useMuseumStore';

export default function NotFound() {
  const addTokens = useMuseumStore((s) => s.addTokens);
  const [claimed, setClaimed] = useState(false);

  useEffect(() => {
    if (!claimed) {
      addTokens(10);
      setClaimed(true);
    }
  }, [claimed, addTokens]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#03050a] px-6 text-center text-slate-100">
      <div className="max-w-md rounded-3xl border border-violet-400/30 bg-slate-950/85 p-8 shadow-2xl backdrop-blur-md">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-300/40 bg-amber-500/15">
          <Orbit className="h-7 w-7 animate-spin text-amber-300" />
        </div>
        <div className="mt-4 font-mono-tech text-xs uppercase tracking-widest text-violet-300">
          Erreur 404 · Room Lost in Time
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          Chambre Perdue dans le Temps
        </h1>
        <p className="mt-3 text-sm text-slate-300">
          « Vous avez dépassé l&apos;horizon des événements de Gargantua. Cette époque n&apos;existe
          pas dans les archives 2006–2046… mais vous venez de trouver un jeton perdu ! »
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 font-mono-tech text-xs font-bold text-amber-200">
          <Sparkles className="h-3.5 w-3.5" />
          Easter Egg Casino : +10 Chrono-Tokens
        </div>

        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
          >
            Retourner en orbite (Gargantua)
          </Link>
        </div>
      </div>
    </main>
  );
}
