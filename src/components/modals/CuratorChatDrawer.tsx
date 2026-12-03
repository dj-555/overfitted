'use client';

import { useState } from 'react';
import { Bot, Compass, Send, X } from 'lucide-react';
import { useMuseumStore } from '@/store/useMuseumStore';

export function CuratorChatDrawer() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const activeYear = useMuseumStore((s) => s.activeYear);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);

  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'ai' | 'user'; text: string }>>([
    {
      role: 'ai',
      text: 'Bienvenue à bord du ChronoMusée 2046. Posez-moi une question sur une époque (2006–2046) ou demandez une visite guidée.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  if (activeModal !== 'curator') return null;

  const ask = async (mode: 'qa' | 'tour', customQ?: string) => {
    const q = customQ ?? question;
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
      const data = await res.json();
      setMessages((m) => [...m, { role: 'ai', text: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: 'ai',
          text: 'Connexion orbitale instable — explorez 2018 (Namib), 2020 (Surfrider) et 2038 (Fusion).',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/15 bg-slate-950/95 p-5 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-violet-300" />
          <div>
            <div className="font-display text-sm font-bold text-white">Conservateur IA</div>
            <div className="font-mono-tech text-[10px] text-slate-400">
              Groq Llama 3.3 + Fallback Local
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          className="rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => ask('tour')}
          className="flex items-center gap-1 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-xs text-violet-200 hover:bg-violet-500/30"
        >
          <Compass className="h-3.5 w-3.5" />
          Générer un parcours guidé
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveModal(null);
            jumpToYear(2038);
          }}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/15"
        >
          Aller en 2038
        </button>
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`rounded-2xl p-3 text-xs leading-relaxed ${
              m.role === 'ai'
                ? 'border border-violet-400/20 bg-violet-500/10 text-slate-100'
                : 'ml-8 bg-amber-400/20 text-amber-100'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && <div className="text-xs text-slate-400">Transmission depuis 2046...</div>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask('qa');
        }}
        className="mt-3 flex gap-2 border-t border-white/10 pt-3"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Posez une question au Conservateur..."
          className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-violet-500 px-3 py-2 text-white hover:bg-violet-400"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
