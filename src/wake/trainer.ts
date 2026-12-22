import { extractWakeFeature, WAKE_SAMPLE_RATE, WAKE_WINDOW_SAMPLES } from './features';
import type { WakeTrainingSample } from './model';

export type WakeHead = 'start' | 'stop';

export interface WakeClip {
  id: string;
  label: 0 | 1;
  source: 'mic' | 'tts' | 'background';
  samples: Float32Array; // 16 kHz mono
  createdAt: number;
  /** TTS voice id for synthetic examples (helps spot mispronunciations). */
  voice?: string;
}

export interface BuildDatasetOptions {
  seed?: number;
  augment?: number;
}

/** Non-background clips below this RMS are treated as accidental silence. */
export const WAKE_MIN_CLIP_RMS = 0.0025;

export function clipRms(samples: Float32Array): number {
  if (!samples.length) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / samples.length);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function windowRms(samples: Float32Array, start: number): number {
  let sum = 0;
  for (let i = 0; i < WAKE_WINDOW_SAMPLES; i++) {
    const s = samples[start + i] ?? 0;
    sum += s * s;
  }
  return Math.sqrt(sum / WAKE_WINDOW_SAMPLES);
}

/** Best (loudest) window of a clip; center-crops if shorter than the wake window. */
function loudestWindow(samples: Float32Array, rand: () => number): { window: Float32Array; start: number } {
  if (samples.length <= WAKE_WINDOW_SAMPLES) {
    const window = new Float32Array(WAKE_WINDOW_SAMPLES);
    window.set(samples);
    return { window, start: 0 };
  }
  const maxStart = samples.length - WAKE_WINDOW_SAMPLES;
  let bestStart = 0;
  let bestRms = -1;
  for (let start = 0; start <= maxStart; start += 320) {
    const level = windowRms(samples, start);
    if (level > bestRms) {
      bestRms = level;
      bestStart = start;
    }
  }
  // Slight random jitter keeps augmented windows from being identical.
  const jitter = Math.round((rand() - 0.5) * 800);
  const start = Math.max(0, Math.min(maxStart, bestStart + jitter));
  return { window: samples.slice(start, start + WAKE_WINDOW_SAMPLES), start };
}

function perturb(window: Float32Array, gain: number, noiseSigma: number, rand: () => number): Float32Array {
  const out = new Float32Array(window.length);
  for (let i = 0; i < window.length; i++) {
    // Box-Muller for Gaussian noise.
    const u1 = Math.max(1e-9, rand());
    const u2 = rand();
    const g = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    out[i] = window[i] * gain + g * noiseSigma;
  }
  return out;
}

/** Turns recorded/synthetic clips into augmented log-mel feature samples. */
export function buildTrainingSamples(clips: WakeClip[], opts: BuildDatasetOptions = {}): WakeTrainingSample[] {
  const rand = mulberry32(opts.seed ?? 4242);
  const augment = opts.augment ?? 8;
  const samples: WakeTrainingSample[] = [];
  for (const clip of clips) {
    if (clip.source !== 'background' && clipRms(clip.samples) < WAKE_MIN_CLIP_RMS) {
      // Near-silent speech recordings poison training (silence gets labeled as
      // keyword/non-keyword). Background clips are intentionally quiet.
      continue;
    }
    if (clip.source === 'background') {
      // Split longer background recordings into overlapping negative windows.
      const hop = Math.floor(WAKE_WINDOW_SAMPLES / 2);
      let emitted = 0;
      if (clip.samples.length >= WAKE_WINDOW_SAMPLES) {
        for (let start = 0; start + WAKE_WINDOW_SAMPLES <= clip.samples.length && emitted < 12; start += hop) {
          const win = clip.samples.subarray(start, start + WAKE_WINDOW_SAMPLES);
          samples.push({ features: extractWakeFeature(win), label: 0, clipId: clip.id });
          samples.push({ features: extractWakeFeature(perturb(win, 0.9 + rand() * 0.2, 0.006, rand)), label: 0, clipId: clip.id });
          emitted++;
        }
      } else {
        samples.push({ features: extractWakeFeature(perturb(clip.samples, 1, 0.004, rand)), label: 0, clipId: clip.id });
      }
      continue;
    }
    const { window } = loudestWindow(clip.samples, rand);
    samples.push({ features: extractWakeFeature(window), label: clip.label, clipId: clip.id });
    const variants = clip.label === 1 ? augment : Math.max(2, Math.floor(augment / 2));
    for (let v = 0; v < variants; v++) {
      const gain = 0.65 + rand() * 0.85;
      const noise = 0.003 + rand() * 0.012;
      samples.push({ features: extractWakeFeature(perturb(window, gain, noise, rand)), label: clip.label, clipId: clip.id });
    }
    // Detector windows slide across the clip, so include time-shifted and
    // context-padded views (important for negatives: partial clip + silence must
    // not look like a keyword).
    const shifts = clip.label === 1 ? [-800, 800] : [-2400, -1200, 1200, 2400];
    for (const shift of shifts) {
      const context = new Float32Array(WAKE_WINDOW_SAMPLES);
      const sourceStart = Math.max(0, Math.min(Math.max(0, clip.samples.length - WAKE_WINDOW_SAMPLES), Math.floor((clip.samples.length - WAKE_WINDOW_SAMPLES) / 2) + shift));
      if (clip.samples.length <= WAKE_WINDOW_SAMPLES) {
        context.set(clip.samples.subarray(0, Math.min(clip.samples.length, WAKE_WINDOW_SAMPLES)));
        // Slide the clip inside the window to simulate padding with silence.
        const shiftPadded = shift;
        const shifted = new Float32Array(WAKE_WINDOW_SAMPLES);
        const from = Math.max(0, shiftPadded);
        const copyLen = Math.min(clip.samples.length, WAKE_WINDOW_SAMPLES - from);
        shifted.set(clip.samples.subarray(0, copyLen), from);
        samples.push({ features: extractWakeFeature(shifted), label: clip.label, clipId: clip.id });
      } else {
        context.set(clip.samples.subarray(sourceStart, sourceStart + WAKE_WINDOW_SAMPLES));
        samples.push({ features: extractWakeFeature(context), label: clip.label, clipId: clip.id });
      }
    }
  }
  // Pure low-level noise must never look like a keyword.
  for (let i = 0; i < 3; i++) {
    const silence = new Float32Array(WAKE_WINDOW_SAMPLES);
    for (let s = 0; s < silence.length; s++) silence[s] = (rand() - 0.5) * 0.006;
    samples.push({ features: extractWakeFeature(silence), label: 0 });
  }
  return samples;
}

/** Splits a background recording into clip entries. */
export function splitBackground(samples: Float32Array): WakeClip[] {
  const chunks: WakeClip[] = [];
  const length = Math.floor((3.2 * WAKE_SAMPLE_RATE));
  const count = Math.max(1, Math.floor(samples.length / WAKE_WINDOW_SAMPLES));
  for (let i = 0; i < count; i++) {
    const start = Math.min(samples.length - WAKE_WINDOW_SAMPLES, i * Math.floor(WAKE_WINDOW_SAMPLES * 0.6));
    const slice = samples.slice(start, Math.min(samples.length, start + length));
    chunks.push({
      id: `bg-${Date.now()}-${i}`,
      label: 0,
      source: 'background',
      samples: slice,
      createdAt: Date.now(),
    });
  }
  return chunks;
}
