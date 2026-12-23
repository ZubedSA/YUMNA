"use client";

/**
 * Ambient Felt-Piano / Harp Synthesizer using Web Audio API.
 * Plays a warm, romantic cinematic arpeggio progression when no external MP3 is provided,
 * or falls back seamlessly so the invitation's audio button always works reliably.
 */
export class AmbientChimePlayer {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private isPlaying = false;

  // Warm romantic progression (Fmaj7 - C/E - Dm9 - Bbmaj7) in Hz
  private readonly sequence = [
    349.23, 440.0, 523.25, 659.25, // F4 A4 C5 E5
    329.63, 392.0, 523.25, 587.33, // E4 G4 C5 D5
    293.66, 440.0, 523.25, 659.25, // D4 A4 C5 E5
    233.08, 349.23, 440.0, 587.33, // Bb3 F4 A4 D5
  ];

  start() {
    if (this.isPlaying || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    this.isPlaying = true;
    this.playNextNote();
    this.timer = setInterval(() => this.playNextNote(), 680);
  }

  private playNextNote() {
    if (!this.ctx || !this.isPlaying) return;
    const freq = this.sequence[this.step % this.sequence.length];
    this.step += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const subOsc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(freq * 0.5, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1100, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.038, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + 2.15);
    subOsc.stop(now + 2.15);
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
