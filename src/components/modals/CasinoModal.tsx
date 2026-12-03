'use client';

import { useState } from 'react';
import { Dices, LockOpen, Sparkles, X } from 'lucide-react';
import { CASINO_CARDS } from '@/lib/catalog';
import { soundEngine } from '@/lib/audio';
import { useMuseumStore } from '@/store/useMuseumStore';

const ROULETTE_TARGETS = [
  { label: '2006 · Aube Web', year: 2006, bonus: 15 },
  { label: '2018 · Aile Namib', wing: 'explorer' as const, bonus: 20 },
  { label: '2020 · Aile Surfrider', wing: 'ocean' as const, bonus: 20 },
  { label: '2035 · Dessalement', year: 2035, bonus: 25 },
  { label: '2038 · Fusion Tokamak', year: 2038, bonus: 30 },
  { label: 'JACKPOT 2046 VIP', year: 2046, jackpot: true, bonus: 50 },
];

export function CasinoModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const chronoTokens = useMuseumStore((s) => s.chronoTokens);
  const winStreak = useMuseumStore((s) => s.winStreak);
  const unlocked2046 = useMuseumStore((s) => s.unlocked2046);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const addTokens = useMuseumStore((s) => s.addTokens);
  const recordCasinoResult = useMuseumStore((s) => s.recordCasinoResult);
  const unlock2046Vip = useMuseumStore((s) => s.unlock2046Vip);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);

  const [tab, setTab] = useState<'bluff' | 'roulette'>('bluff');
  const [cardIdx, setCardIdx] = useState(0);
  const [curatorPitch, setCuratorPitch] = useState<string | null>(null);
  const [loadingPitch, setLoadingPitch] = useState(false);
  const [reveal, setReveal] = useState<{ won: boolean; text: string } | null>(null);
  const [spinResult, setSpinResult] = useState<(typeof ROULETTE_TARGETS)[number] | null>(null);
  const [spinning, setSpinning] = useState(false);

  if (activeModal !== 'casino') return null;

  const card = CASINO_CARDS[cardIdx % CASINO_CARDS.length];

  const askCuratorHint = async () => {
    setLoadingPitch(true);
    soundEngine.playChip();
    try {
      const res = await fetch('/api/curator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'bluff', cardId: card.id }),
      });
      const data = await res.json();
      setCuratorPitch(data.reply);
    } catch {
      setCuratorPitch(card.pitch);
    } finally {
      setLoadingPitch(false);
    }
  };

  const handleGuess = (guessReal: boolean) => {
    soundEngine.playChip();
    const won = guessReal === card.isRealInvention;
    recordCasinoResult(won);
    setReveal({
      won,
      text: card.revealExplanation,
    });
  };

  const nextCard = () => {
    setCardIdx((i) => i + 1);
    setReveal(null);
    setCuratorPitch(null);
  };

  const spinRoulette = () => {
    if (spinning) return;
    soundEngine.playChip();
    setSpinning(true);
    setSpinResult(null);
    setTimeout(() => {
      const pick = ROULETTE_TARGETS[Math.floor(Math.random() * ROULETTE_TARGETS.length)];
      setSpinResult(pick);
      addTokens(pick.bonus);
      if (pick.jackpot) unlock2046Vip();
      soundEngine.playWin();
      setSpinning(false);
    }, 850);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl rounded-3xl border border-amber-300/30 bg-slate-950/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-widest text-amber-300">
              All in sur l&apos;UX · CGI
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Le Casino des Époques
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-1 font-mono-tech text-xs font-bold text-amber-200">
              {chronoTokens} 🪙
            </span>
            <span className="rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-1 font-mono-tech text-xs text-violet-200">
              {unlocked2046 ? '2046 VIP 🔓' : `Série ${winStreak}/3`}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('bluff')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'bluff'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Bluff du Conservateur IA
          </button>
          <button
            type="button"
            onClick={() => setTab('roulette')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === 'roulette'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            Roulette Temporelle
          </button>
        </div>

        {tab === 'bluff' ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-slate-900 to-violet-950/40 p-5">
              <div className="flex items-center justify-between text-xs text-amber-300">
                <span className="font-mono-tech">CARTE MYSTÈRE · {card.year}</span>
                <span className="uppercase text-slate-400">{card.wing}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-white">{card.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{card.pitch}</p>

              {curatorPitch && (
                <div className="mt-3 rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 text-xs text-violet-100">
                  <span className="font-bold text-violet-300">Conservateur IA : </span>
                  {curatorPitch}
                </div>
              )}
            </div>

            {!reveal ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={askCuratorHint}
                  disabled={loadingPitch}
                  className="rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-2 text-xs font-medium text-violet-200 hover:bg-violet-500/30"
                >
                  {loadingPitch ? 'Analyse IA...' : 'Demander au Conservateur IA (Bluff ?)'}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleGuess(true)}
                    className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    Vraie Invention (+35 🪙)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGuess(false)}
                    className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400"
                  >
                    Hallucination IA (+35 🪙)
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-white/15 bg-white/5 p-4">
                <div
                  className={`font-display text-sm font-bold ${
                    reveal.won ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {reveal.won ? 'Gagné ! (+35 🪙)' : 'Piégé par le bluff ! (-10 🪙)'}
                </div>
                <p className="text-xs text-slate-200">{reveal.text}</p>
                {unlocked2046 && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    <LockOpen className="h-4 w-4" />
                    Chambre VIP 2046 déverrouillée !
                  </div>
                )}
                <button
                  type="button"
                  onClick={nextCard}
                  className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  Carte suivante
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4 text-center">
            <div className="rounded-2xl border border-amber-400/25 bg-slate-900/80 p-6">
              <Dices
                className={`mx-auto h-12 w-12 text-amber-300 ${spinning ? 'animate-spin' : ''}`}
              />
              <p className="mt-2 text-xs text-slate-300">
                Lancez la Roulette Temporelle (gratuit) pour gagner des Chrono-Tokens et vous
                téléporter vers une époque.
              </p>
              <button
                type="button"
                onClick={spinRoulette}
                disabled={spinning}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                <Sparkles className="h-4 w-4" />
                {spinning ? 'Distorsion temporelle...' : 'Tourner la Roulette'}
              </button>
            </div>

            {spinResult && (
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4">
                <div className="font-display text-base font-bold text-emerald-200">
                  {spinResult.label} (+{spinResult.bonus} 🪙)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    if ('wing' in spinResult && spinResult.wing) {
                      enterWing(spinResult.wing);
                    } else if ('year' in spinResult && spinResult.year) {
                      jumpToYear(spinResult.year);
                    }
                  }}
                  className="mt-3 rounded-xl bg-white px-4 py-1.5 text-xs font-bold text-slate-950"
                >
                  Téléportation immédiate
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
