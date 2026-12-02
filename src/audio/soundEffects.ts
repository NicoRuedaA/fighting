import { CombatEventKind } from '../domain/types';

class ArcadeAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public play(kind: CombatEventKind): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (kind === 'hit') {
      this.tone(ctx, 'sawtooth', 240, 75, now, 0.14, 0.16);
      this.tone(ctx, 'square', 520, 180, now, 0.08, 0.09);
    } else if (kind === 'counter') {
      this.tone(ctx, 'sawtooth', 360, 90, now, 0.2, 0.22);
      this.tone(ctx, 'triangle', 740, 1180, now + 0.04, 0.18, 0.14);
    } else if (kind === 'block') {
      this.tone(ctx, 'triangle', 680, 980, now, 0.12, 0.14);
      this.tone(ctx, 'sine', 1200, 820, now + 0.05, 0.1, 0.08);
    } else if (kind === 'miss') {
      this.tone(ctx, 'sawtooth', 160, 95, now, 0.16, 0.1);
    } else if (kind === 'ko') {
      this.tone(ctx, 'sawtooth', 280, 48, now, 0.45, 0.24);
      this.tone(ctx, 'square', 520, 120, now + 0.08, 0.35, 0.14);
    }
  }

  private tone(
    ctx: AudioContext,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      startTime + duration
    );

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

export const arcadeAudio = new ArcadeAudio();
