// Gentle Web Audio API chiptune SFX synthesizer for cheerful feedback

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  step() {
    this.playTone(170 + Math.random() * 35, 0.045, 'triangle', 0.025, 0, 120);
  }

  click() {
    this.playTone(540, 0.06, 'sine', 0.06, 0, 680);
  }

  pop() {
    this.playTone(420, 0.07, 'triangle', 0.07, 0, 560);
  }

  correct() {
    this.playTone(523.25, 0.12, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.2, 'triangle', 0.1, 0.18);
  }

  wrong() {
    this.playTone(260, 0.14, 'sawtooth', 0.05, 0, 190);
    this.playTone(210, 0.18, 'sawtooth', 0.05, 0.1, 150);
  }

  star() {
    this.playTone(784, 0.1, 'sine', 0.08, 0);
    this.playTone(1046.5, 0.14, 'sine', 0.08, 0.08);
    this.playTone(1318.5, 0.22, 'sine', 0.08, 0.16);
  }

  catch() {
    this.playTone(480, 0.08, 'triangle', 0.08, 0, 760);
  }

  jump() {
    this.playTone(260, 0.12, 'square', 0.035, 0, 540);
  }

  hit() {
    this.playTone(180, 0.14, 'sawtooth', 0.06, 0, 80);
  }

  schoolBell() {
    // Cheerful "Ting-Nong-Tong-Teng" Indonesian school chime
    this.playTone(659.25, 0.35, 'sine', 0.08, 0);
    this.playTone(523.25, 0.35, 'sine', 0.08, 0.28);
    this.playTone(587.33, 0.35, 'sine', 0.08, 0.56);
    this.playTone(392.0, 0.55, 'sine', 0.09, 0.84);
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.66];
    const durs = [0.12, 0.12, 0.12, 0.18, 0.12, 0.55];
    notes.forEach((n, i) => {
      this.playTone(n, durs[i], 'triangle', 0.1, times[i]);
      if (i === notes.length - 1) {
        this.playTone(523.25, 0.55, 'sine', 0.06, times[i]);
        this.playTone(659.25, 0.55, 'sine', 0.06, times[i]);
      }
    });
  }
}

export const sound = new SoundEngine();
