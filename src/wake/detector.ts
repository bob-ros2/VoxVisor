import { rms } from '../audio/resample';
import { extractWakeFeature, WAKE_WINDOW_SAMPLES } from './features';
import type { WakeModel } from './model';

export interface DetectorOptions {
  threshold?: number;
  /** How often the window is scored (default 100 ms). */
  hopSamples?: number;
  /** Debounce after a trigger (default 1400 ms). */
  cooldownMs?: number;
  /** Consecutive scored windows above threshold needed to trigger (default 2). */
  confirmHits?: number;
  /** Skip scoring when the window RMS is below this (energy gate). */
  minRms?: number;
}

export interface DetectorResult {
  score: number;
  smoothScore: number;
  triggered: boolean;
}

export class WakeDetector {
  private readonly threshold: number;
  private readonly hopSamples: number;
  private readonly cooldownMs: number;
  private readonly confirmHits: number;
  private readonly minRms: number;
  private buffer = new Float32Array(0);
  private sinceScore = 0;
  private lastTriggerAt = -Infinity;
  private smooth = 0;
  private aboveCount = 0;
  lastScore = 0;
  lastSmoothScore = 0;

  constructor(private readonly model: WakeModel, opts: DetectorOptions = {}) {
    this.threshold = opts.threshold ?? model.data.threshold;
    this.hopSamples = opts.hopSamples ?? 1600;
    this.cooldownMs = opts.cooldownMs ?? 1400;
    this.confirmHits = opts.confirmHits ?? 2;
    this.minRms = opts.minRms ?? 0.004;
  }

  reset(): void {
    this.buffer = new Float32Array(0);
    this.sinceScore = 0;
    this.smooth = 0;
    this.aboveCount = 0;
    this.lastScore = 0;
    this.lastSmoothScore = 0;
  }

  /** Feed 16 kHz mono audio; returns scoring state when a hop was evaluated. */
  push(samples: Float32Array, nowMs: number): DetectorResult | null {
    const merged = this.buffer.length ? new Float32Array(this.buffer.length + samples.length) : samples.slice();
    if (this.buffer.length) {
      merged.set(this.buffer, 0);
      merged.set(samples, this.buffer.length);
    }
    this.buffer = merged.length > WAKE_WINDOW_SAMPLES ? merged.slice(merged.length - WAKE_WINDOW_SAMPLES) : merged;
    this.sinceScore += samples.length;
    if (this.sinceScore < this.hopSamples || this.buffer.length < WAKE_WINDOW_SAMPLES) return null;
    this.sinceScore = 0;
    const energy = rms(this.buffer);
    let score = 0;
    if (energy >= this.minRms) {
      score = this.model.predict(extractWakeFeature(this.buffer));
      this.smooth = this.smooth * 0.4 + score * 0.6;
    } else {
      this.smooth = 0;
    }
    this.lastScore = score;
    const smoothScore = this.smooth;
    this.lastSmoothScore = smoothScore;
    const above = smoothScore >= this.threshold;
    this.aboveCount = above ? this.aboveCount + 1 : 0;
    // One isolated high-scoring window is often a transient misclassification of
    // other speech; require consecutive confirmations over ~200 ms.
    const triggered = above && this.aboveCount >= this.confirmHits && nowMs - this.lastTriggerAt >= this.cooldownMs;
    if (triggered) {
      this.lastTriggerAt = nowMs;
      this.aboveCount = 0;
      this.smooth = 0;
      this.buffer = new Float32Array(0);
    }
    return { score, smoothScore, triggered };
  }
}
