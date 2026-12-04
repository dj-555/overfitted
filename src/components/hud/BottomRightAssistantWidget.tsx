'use client';

import { useEffect, useState } from 'react';
import { Award, Compass, MessageSquare, Send, Sparkles, Volume2, X } from 'lucide-react';
import { narratorEngine } from '@/lib/narrator';
import { getChamberMeta } from '@/lib/catalog';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';

interface TourStop {
  label: string;
  year?: number;
  wing?: 'explorer' | 'ocean';
  slot?: 1 | 2 | 3;
}

/**
 * OTT-style Bottom-Right Floating Launcher & Pop-up Card.
 * Clicking the bottom-right launcher opens a sleek concierge popover without leaving the 3D scene.
 */
export function BottomRightAssistantWidget() {
  const activeYear = useMuseumStore((s) => s.activeYear);
  const visitedYears = useMuseumStore((s) => s.visitedYears);
  const collectedExhibitIds = useMuseumStore((s) => s.collectedExhibitIds);
  const chronoTokens = useMuseumStore((s) => s.chronoTokens);
  const autoNarrate = useMuseumStore((s) => s.autoNarrate);
  const activeKnowledge = useMuseumStore((s) => s.activeKnowledge);

  const toggleAutoNarrate = useMuseumStore((s) => s.toggleAutoNarrate);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const inspectHistorySlot = useMuseumStore((s) => s.inspectHistorySlot);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'voice' | 'mcp'>('chat');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<
    Array<{ role: 'ai' | 'user'; text: string; stops?: TourStop[]; followUpChips?: string[] }>
  >([
    {
      role: 'ai',
      text: 'Bonjour ! Je suis Prof. Chronos. Demandez-moi une visite guidée ou une anecdote sur n’importe quelle année (2006–2046).',
      stops: [
        { label: '2018 · Namib', wing: 'explorer' },
        { label: '2020 · Surfrider', wing: 'ocean' },
      ],
      followUpChips: ['Visite guidée vers 2006', 'Où sont les 3 anomalies ?'],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return narratorEngine.subscribe((s) => setSpeaking(s));
  }, []);

  const askCurator = async (mode: 'qa' | 'tour', customText?: string) => {
    const q = customText ?? question;
    if (mode === 'qa' && !q.trim()) return;
    if (mode === 'qa') {
      setMessages((m) => [...m, { role: 'user', text: q }]);
      setQuestion('');
    }
    setLoading(true);
    try {
      const res = await fetch('/api/curator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, year: activeYear, question: q }),
      });
      const data = (await res.json()) as {
        reply?: string;
        stops?: TourStop[];
        followUpChips?: string[];
      };
      const reply =
        data.reply ?? 'Explorez 2018 (Namib), 2020 (Surfrider) et 2038 (Fusion).';
      setMessages((m) => [
        ...m,
        { role: 'ai', text: reply, stops: data.stops, followUpChips: data.followUpChips },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: 'ai', text: 'Signal orbital ralenti — explorez les galeries 2018, 2020 et 2038.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const meta = getChamberMeta(activeYear);

  return (
    <div className="pointer-events-auto fixed bottom-20 right-4 z-40 sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 flex w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0a0812]/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
          {/* Popover Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-500/15 to-rose-500/15 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <ProfessorAvatar size={34} />
              <div>
                <div className="font-display text-xs font-semibold text-white">
                  Prof. Chronos · Concierge IA
                </div>
                <div className="font-mono-tech text-[10px] text-amber-300">
                  {visitedYears.length}/41 Terres · {chronoTokens} 🪙
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer l'assistant"
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 border-b border-white/10 bg-white/[0.02] text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setTab('chat')}
              className={`py-2 transition ${
                tab === 'chat' ? 'border-b-2 border-amber-300 text-amber-300' : 'text-slate-400'
              }`}
            >
              IA Guide
            </button>
            <button
              type="button"
              onClick={() => setTab('voice')}
              className={`py-2 transition ${
                tab === 'voice' ? 'border-b-2 border-amber-300 text-amber-300' : 'text-slate-400'
              }`}
            >
              Audioguide
            </button>
            <button
              type="button"
              onClick={() => setTab('mcp')}
              className={`py-2 transition ${
                tab === 'mcp' ? 'border-b-2 border-amber-300 text-amber-300' : 'text-slate-400'
              }`}
            >
              Défis &amp; MCP
            </button>
          </div>

          {/* Tab Body */}
          {tab === 'chat' && (
            <div className="flex h-72 flex-col p-3">
              <div className="mb-2 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => void askCurator('tour')}
                  className="flex items-center gap-1 rounded-lg border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[10px] font-medium text-violet-200 hover:bg-violet-500/30"
                >
                  <Compass className="h-3 w-3" />
                  Parcours guidé
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    jumpToYear(2022);
                  }}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-slate-200 hover:bg-white/15"
                >
                  Visiter 2022
                </button>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                      m.role === 'ai'
                        ? 'border border-white/10 bg-white/[0.04] text-slate-200'
                        : 'ml-6 bg-amber-400/20 text-amber-100'
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.role === 'ai' && m.stops && m.stops.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {m.stops.map((st) => (
                          <button
                            key={st.label}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              if (st.wing) enterWing(st.wing);
                              else if (st.year && st.slot && viewMode === 'chamber' && activeYear === st.year) {
                                inspectHistorySlot(st.slot);
                              } else if (st.year) {
                                jumpToYear(st.year);
                              }
                            }}
                            className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950 hover:bg-amber-300"
                          >
                            {st.label} →
                          </button>
                        ))}
                      </div>
                    )}
                    {m.role === 'ai' &&
                      i === messages.length - 1 &&
                      m.followUpChips &&
                      m.followUpChips.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1 border-t border-white/10 pt-1.5">
                          {m.followUpChips.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => void askCurator('qa', chip)}
                              className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] text-amber-200 hover:bg-white/15"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                ))}
                {loading && <div className="text-[11px] text-slate-400">Connexion Groq...</div>}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void askCurator('qa');
                }}
                className="mt-2 flex gap-1.5 border-t border-white/10 pt-2"
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Poser une question..."
                  className="flex-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-amber-400 px-2.5 text-slate-950 hover:bg-amber-300"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}

          {tab === 'voice' && (
            <div className="space-y-3 p-4 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="font-semibold text-white">Secteur actif : {meta.planetName}</div>
                <p className="mt-1 text-[11px] text-slate-300">
                  {activeKnowledge?.aiSynthesis || meta.breakthrough}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (speaking) narratorEngine.stop();
                    else {
                      void narratorEngine.narrateYearOrExhibit({
                        year: activeYear,
                        title: meta.planetName,
                        summary: meta.breakthrough,
                        aiSynthesis: activeKnowledge?.aiSynthesis,
                      });
                    }
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 font-semibold text-slate-950"
                >
                  <Volume2 className="h-4 w-4" />
                  {speaking ? 'Arrêter la voix' : 'Lire cette salle'}
                </button>
                <button
                  type="button"
                  onClick={toggleAutoNarrate}
                  className={`rounded-xl border px-3 py-2 font-medium ${
                    autoNarrate
                      ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  Auto : {autoNarrate ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          )}

          {tab === 'mcp' && (
            <div className="space-y-2.5 p-4 text-xs">
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                <div className="font-mono-tech text-[10px] text-emerald-300">
                  SERVEUR MCP ACTIF · /api/mcp
                </div>
                <div className="mt-1 text-[11px] text-slate-200">
                  Outils : <code>search_exhibits</code>, <code>generate_guided_tour</code>,{' '}
                  <code>propose_exhibit</code>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setActiveModal('passeport');
                  }}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 py-2 text-[11px] text-white hover:bg-white/10"
                >
                  <Award className="h-3.5 w-3.5 text-amber-300" />
                  Passeport ({collectedExhibitIds.length}★)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    enterWing('ocean');
                  }}
                  className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 py-2 text-[11px] text-cyan-200"
                >
                  Aile Surfrider
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sleek OTT-Style Bottom-Right Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Ouvrir le Concierge ChronoMusée"
        className="ml-auto flex h-13 items-center gap-2 rounded-full border border-amber-300/45 bg-[#120b0a]/90 px-4 text-xs font-semibold text-white shadow-[0_12px_40px_rgba(0,0,0,0.75)] backdrop-blur-2xl transition hover:scale-105 hover:border-amber-300"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950">
          {open ? <X className="h-4 w-4" /> : <MessageSquare className="h-3.5 w-3.5" />}
        </span>
        <span className="hidden sm:inline">Concierge IA</span>
        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
      </button>
    </div>
  );
}
