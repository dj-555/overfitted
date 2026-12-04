'use client';

import { useEffect, useRef, useState } from 'react';
import { Compass, Send, Sparkles, Square, Volume2, X } from 'lucide-react';
import { narratorEngine } from '@/lib/narrator';
import { useMuseumStore } from '@/store/useMuseumStore';
import { ProfessorAvatar } from '@/components/ui/professor-avatar';

interface TourStop {
  label: string;
  year?: number;
  wing?: 'explorer' | 'ocean';
  slot?: 1 | 2 | 3;
}

interface ChatMessage {
  role: 'ai' | 'user';
  text: string;
  stops?: TourStop[];
  followUpChips?: string[];
}

const QUICK_PROMPTS = [
  'Que voir cette année ?',
  'Parle-moi du Covid-19 en 2020',
  'Où sont les 3 anomalies ?',
  'Comment débloquer 2046 ?',
];

export function CuratorChatDrawer() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);
  const inspectHistorySlot = useMuseumStore((s) => s.inspectHistorySlot);

  const [question, setQuestion] = useState('');
  const [voiceReply, setVoiceReply] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'ai',
      text: "Bonjour ! Je suis Prof. Chronos, votre guide IA du ChronoMusée 2046. Demandez-moi une visite guidée ou posez une question sur n'importe quelle époque (2006–2046) — je peux vous y téléporter directement !",
      stops: [
        { label: '2018 · Namib (Aile II)', wing: 'explorer' },
        { label: '2020 · Surfrider (Aile III)', wing: 'ocean' },
        { label: '2022 · James Webb', year: 2022 },
      ],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return narratorEngine.subscribe((s) => setIsSpeaking(s));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  if (activeModal !== 'curator') return null;

  const navigateStop = (stop: TourStop) => {
    setActiveModal(null);
    if (stop.wing) enterWing(stop.wing);
    else if (stop.year && stop.slot && viewMode === 'chamber' && activeYear === stop.year) {
      inspectHistorySlot(stop.slot);
    } else if (stop.year) {
      jumpToYear(stop.year);
    }
  };

  const ask = async (mode: 'qa' | 'tour', customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (mode === 'qa' && !q) return;

    const historySnapshot = messages.slice(-4).map((m) => ({ role: m.role, text: m.text }));
    if (mode === 'qa') {
      setMessages((m) => [...m, { role: 'user', text: q }]);
      if (!customQ) setQuestion('');
    } else {
      setMessages((m) => [...m, { role: 'user', text: 'Génère-moi une visite guidée du musée !' }]);
    }

    setLoading(true);
    try {
      const res = await fetch('/api/curator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          year: activeYear,
          question: q,
          history: historySnapshot,
        }),
      });
      const data = (await res.json()) as {
        reply: string;
        stops?: TourStop[];
        followUpChips?: string[];
      };
      setMessages((m) => [
        ...m,
        { role: 'ai', text: data.reply, stops: data.stops, followUpChips: data.followUpChips },
      ]);
      if (voiceReply && data.reply) {
        narratorEngine.speak(data.reply.replace(/\[[^\]]+\]/g, ''));
      }
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: 'ai',
          text: 'Connexion orbitale instable — explorez 2018 (Namib), 2020 (Surfrider) et 2038 (Fusion).',
          stops: [
            { label: '2018 · Namib', wing: 'explorer' },
            { label: '2020 · Surfrider', wing: 'ocean' },
            { label: '2038 · Fusion', year: 2038 },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#c59b45]/45 bg-[#0e0b09]/95 p-5 text-[#faf6ef] shadow-2xl backdrop-blur-2xl">
      {/* Header with Prof. Chronos Avatar + Voice Toggle */}
      <div className="flex items-center justify-between border-b border-[#c59b45]/25 pb-3.5">
        <div className="flex items-center gap-3">
          <ProfessorAvatar size={42} />
          <div>
            <div className="font-display text-sm font-bold text-[#fef3c7]">
              Prof. Chronos · Guide IA
            </div>
            <div className="font-mono-tech text-[10px] text-[#c59b45]">
              Secteur {activeYear} · Groq + Archives 2006–2046
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (isSpeaking) narratorEngine.stop();
              setVoiceReply((v) => !v);
            }}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
              voiceReply
                ? 'border-[#c59b45]/60 bg-[#c59b45]/20 text-[#fbbf24]'
                : 'border-white/15 bg-white/5 text-slate-400'
            }`}
            title="Activer/couper la voix automatique du guide"
          >
            <Volume2 className="h-3 w-3" />
            {voiceReply ? 'Voix ON' : 'Voix OFF'}
          </button>
          <button
            type="button"
            onClick={() => {
              narratorEngine.stop();
              setActiveModal(null);
            }}
            className="rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Primary Tour CTA + Suggested Questions */}
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void ask('tour')}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#fbbf24] px-3.5 py-1.5 text-xs font-bold text-[#14110f] shadow transition hover:brightness-105"
          >
            <Compass className="h-3.5 w-3.5" />
            Visite guidée interactive
          </button>
          {isSpeaking && (
            <button
              type="button"
              onClick={() => narratorEngine.stop()}
              className="inline-flex items-center gap-1 rounded-full bg-[#991b1b] px-3 py-1.5 text-xs font-bold text-white"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop voix
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => void ask('qa', p)}
              className="rounded-full border border-[#c59b45]/30 bg-white/[0.04] px-2.5 py-1 text-[10px] text-[#e5d5b5] transition hover:border-[#fbbf24] hover:bg-white/10"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
              m.role === 'ai'
                ? 'border border-[#c59b45]/30 bg-[#1a1410] text-[#f5efe6]'
                : 'ml-8 bg-[#c59b45]/20 text-[#fef3c7]'
            }`}
          >
            <p>{m.text}</p>

            {m.role === 'ai' && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => narratorEngine.speak(m.text.replace(/\[[^\]]+\]/g, ''))}
                  className="inline-flex items-center gap-1 rounded-full border border-[#c59b45]/40 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-[#fbbf24] hover:bg-white/15"
                >
                  <Volume2 className="h-3 w-3" /> Écouter
                </button>
                {m.stops?.map((stop) => (
                  <button
                    key={stop.label}
                    type="button"
                    onClick={() => navigateStop(stop)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#fbbf24] px-2.5 py-0.5 text-[10px] font-bold text-[#14110f] transition hover:brightness-105"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    {stop.label} →
                  </button>
                ))}
              </div>
            )}
            {m.role === 'ai' &&
              i === messages.length - 1 &&
              m.followUpChips &&
              m.followUpChips.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1 border-t border-[#c59b45]/20 pt-2">
                  {m.followUpChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void ask('qa', chip)}
                      className="rounded-full border border-[#c59b45]/35 bg-white/5 px-2 py-0.5 text-[10px] text-[#e5d5b5] hover:bg-white/15"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
          </div>
        ))}
        {loading && (
          <div className="font-mono-tech text-[11px] text-[#c59b45]">
            Prof. Chronos consulte les archives 2006–2046...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask('qa');
        }}
        className="mt-3 flex gap-2 border-t border-[#c59b45]/25 pt-3"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Posez une question à Prof. Chronos..."
          className="flex-1 rounded-xl border border-[#c59b45]/35 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-stone-400 focus:border-[#fbbf24] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#fbbf24] px-3.5 py-2 text-[#14110f] transition hover:brightness-105"
          aria-label="Envoyer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
