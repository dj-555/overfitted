import { soundEngine } from '@/lib/audio';

export interface NarratorState {
  speaking: boolean;
  text: string | null;
  currentExcerpt: string | null;
  energy: number;
}

type NarratorListener = (speaking: boolean, text: string | null, state: NarratorState) => void;

class NarratorVoiceEngine {
  private speaking = false;
  private currentText: string | null = null;
  private currentExcerpt: string | null = null;
  private energy = 0;
  private listeners = new Set<NarratorListener>();
  private autoEnabled = false;
  private syllableTimer: ReturnType<typeof setInterval> | null = null;
  private wordCursor = 0;

  public subscribe(fn: NarratorListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public getState(): NarratorState {
    return {
      speaking: this.speaking,
      text: this.currentText,
      currentExcerpt: this.currentExcerpt,
      energy: this.energy,
    };
  }

  private notify() {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(this.speaking, this.currentText, snapshot));
  }

  public isAutoEnabled() {
    return this.autoEnabled;
  }

  public setAutoEnabled(val: boolean) {
    this.autoEnabled = val;
  }

  private clearTicker() {
    if (this.syllableTimer) {
      clearInterval(this.syllableTimer);
      this.syllableTimer = null;
    }
  }

  private startSyllableTicker(cleanText: string) {
    this.clearTicker();
    const words = cleanText.split(/\s+/).filter(Boolean);
    this.wordCursor = 0;

    const updateChunk = (idx: number) => {
      const start = Math.max(0, idx - 2);
      const slice = words.slice(start, start + 9).join(' ');
      this.currentExcerpt = slice || cleanText.slice(0, 80);
    };

    updateChunk(0);

    // Fallback rhythmic syllable & subtitle driver (also ensures smooth lip-sync on voices without onboundary)
    this.syllableTimer = setInterval(() => {
      if (!this.speaking) {
        this.energy = 0;
        this.clearTicker();
        return;
      }
      const w = words[this.wordCursor % Math.max(1, words.length)] || 'a';
      const vowelBoost = (w.match(/[aeiouyéèêàùôî]/gi)?.length ?? 1) * 0.22;
      this.energy = Math.min(1, 0.35 + vowelBoost + Math.random() * 0.35);
      if (Math.random() > 0.52 && this.wordCursor < words.length - 1) {
        this.wordCursor += 1;
        updateChunk(this.wordCursor);
      }
      this.notify();
    }, 145);
  }

  public speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const clean = text.trim();
    if (!clean) return;

    window.speechSynthesis.cancel();
    this.clearTicker();
    soundEngine.pauseForVoice();

    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'fr-FR';
    utter.rate = 1.01;
    utter.pitch = 0.98;

    const voices = window.speechSynthesis.getVoices();
    const frVoice =
      voices.find(
        (v) => v.lang.startsWith('fr') && /natural|google|thomas|amélie|denise|henri|paul/i.test(v.name)
      ) || voices.find((v) => v.lang.startsWith('fr'));
    if (frVoice) utter.voice = frVoice;

    utter.onstart = () => {
      this.speaking = true;
      this.currentText = clean;
      this.energy = 0.7;
      this.startSyllableTicker(clean);
      this.notify();
    };

    utter.onboundary = (ev) => {
      if (ev.name === 'word' && typeof ev.charIndex === 'number') {
        const sub = clean.slice(ev.charIndex, ev.charIndex + 72).split(/\s+/).slice(0, 9).join(' ');
        if (sub) {
          this.currentExcerpt = sub;
          this.energy = 0.85;
          this.notify();
        }
      }
    };

    utter.onend = () => {
      this.speaking = false;
      this.currentText = null;
      this.currentExcerpt = null;
      this.energy = 0;
      this.clearTicker();
      soundEngine.resumeAfterVoice();
      this.notify();
    };

    utter.onerror = () => {
      this.speaking = false;
      this.currentText = null;
      this.currentExcerpt = null;
      this.energy = 0;
      this.clearTicker();
      soundEngine.resumeAfterVoice();
      this.notify();
    };

    window.speechSynthesis.speak(utter);
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.clearTicker();
    this.speaking = false;
    this.currentText = null;
    this.currentExcerpt = null;
    this.energy = 0;
    soundEngine.resumeAfterVoice();
    this.notify();
  }

  public async narrateYearOrExhibit(params: {
    year: number;
    title: string;
    summary: string;
    aiSynthesis?: string | null;
  }) {
    if (params.aiSynthesis) {
      this.speak(
        `Bonjour et bienvenue devant l'archive de ${params.year} : ${params.title}. ${params.aiSynthesis}`
      );
      return;
    }

    try {
      const res = await fetch('/api/curator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'narrate',
          year: params.year,
          question: `${params.title} — ${params.summary}`,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        if (data.reply) {
          this.speak(data.reply);
          return;
        }
      }
    } catch {
      // Fallback directly to exhibit text
    }

    this.speak(`Bienvenue devant l'œuvre de ${params.year} : ${params.title}. ${params.summary}`);
  }
}

export const narratorEngine = new NarratorVoiceEngine();
