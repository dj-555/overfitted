type NarratorListener = (speaking: boolean, text: string | null) => void;

class NarratorVoiceEngine {
  private speaking = false;
  private currentText: string | null = null;
  private listeners = new Set<NarratorListener>();
  private autoEnabled = false;

  public subscribe(fn: NarratorListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.speaking, this.currentText));
  }

  public isAutoEnabled() {
    return this.autoEnabled;
  }

  public setAutoEnabled(val: boolean) {
    this.autoEnabled = val;
  }

  public speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const clean = text.trim();
    if (!clean) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'fr-FR';
    utter.rate = 1.02;
    utter.pitch = 0.98;

    const voices = window.speechSynthesis.getVoices();
    const frVoice =
      voices.find((v) => v.lang.startsWith('fr') && /natural|google|thomas|amélie|denise|henri/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('fr'));
    if (frVoice) utter.voice = frVoice;

    utter.onstart = () => {
      this.speaking = true;
      this.currentText = clean;
      this.notify();
    };
    utter.onend = () => {
      this.speaking = false;
      this.currentText = null;
      this.notify();
    };
    utter.onerror = () => {
      this.speaking = false;
      this.currentText = null;
      this.notify();
    };

    window.speechSynthesis.speak(utter);
  }

  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.speaking = false;
    this.currentText = null;
    this.notify();
  }

  public async narrateYearOrExhibit(params: {
    year: number;
    title: string;
    summary: string;
    aiSynthesis?: string | null;
  }) {
    if (params.aiSynthesis) {
      this.speak(`${params.title}, année ${params.year}. ${params.aiSynthesis}`);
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

    this.speak(`${params.title}, année ${params.year}. ${params.summary}`);
  }
}

export const narratorEngine = new NarratorVoiceEngine();
