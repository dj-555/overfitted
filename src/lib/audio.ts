class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundtrack: HTMLAudioElement | null = null;
  private enabled = true;
  private voiceActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureSoundtrack(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.soundtrack) {
      const audio = new Audio('/audio/soundtrack.aac');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.42;
      this.soundtrack = audio;
    }
    return this.soundtrack;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (on && !this.voiceActive) {
      this.startSoundtrack();
    } else {
      this.pauseSoundtrack();
    }
  }

  /**
   * Called on first user pointer/keyboard gesture so browser autoplay policy allows playback.
   */
  public unlockAndStart() {
    if (!this.enabled || this.voiceActive) return;
    this.startSoundtrack();
  }

  public startSoundtrack() {
    if (!this.enabled || this.voiceActive) return;
    const track = this.ensureSoundtrack();
    if (!track) return;
    if (track.paused) {
      void track.play().catch(() => {
        // Browser will allow playback on next user gesture
      });
    }
  }

  public pauseSoundtrack() {
    if (this.soundtrack && !this.soundtrack.paused) {
      this.soundtrack.pause();
    }
  }

  /**
   * Stops the soundtrack immediately when Prof. Chronos starts speaking.
   */
  public pauseForVoice() {
    this.voiceActive = true;
    this.pauseSoundtrack();
  }

  /**
   * Resumes the looped soundtrack when Prof. Chronos finishes or stops speaking.
   */
  public resumeAfterVoice() {
    this.voiceActive = false;
    if (this.enabled) {
      this.startSoundtrack();
    }
  }

  public playWarp() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.55);
    osc.frequency.exponentialRampToValueAtTime(75, now + 1.1);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(300, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.5);
    filter.frequency.exponentialRampToValueAtTime(220, now + 1.1);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.15);
  }

  public playChip() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playWin() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  public playGlitch() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.setValueAtTime(92, now + 0.05);
    osc.frequency.setValueAtTime(148, now + 0.1);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }
}

export const soundEngine = new SoundEngine();
