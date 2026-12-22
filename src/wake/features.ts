// Log-mel feature extraction for the local wake-word model.
// Fully deterministic, pure TypeScript, no dependencies.

export const WAKE_SAMPLE_RATE = 16000;
export const WAKE_FRAME_LEN = 400; // 25 ms
export const WAKE_HOP_LEN = 160; // 10 ms
export const WAKE_MEL_BANDS = 32;
export const WAKE_FEATURE_FRAMES = 100; // 1.015 s window
export const WAKE_TIME_BINS = 20;
export const WAKE_FEATURE_DIM = WAKE_MEL_BANDS * WAKE_TIME_BINS; // 640
export const WAKE_WINDOW_SAMPLES = WAKE_FRAME_LEN + WAKE_HOP_LEN * (WAKE_FEATURE_FRAMES - 1); // 16240

const FFT_SIZE = 512;
const LOG_MEL_FLOOR = 1e-8;

const hann = new Float64Array(WAKE_FRAME_LEN);
for (let i = 0; i < WAKE_FRAME_LEN; i++) hann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (WAKE_FRAME_LEN - 1));

interface MelFilter {
  start: number;
  weights: Float64Array;
}

function hzToMel(hz: number): number {
  return 2595 * Math.log10(1 + hz / 700);
}

function melToHz(mel: number): number {
  return 700 * (10 ** (mel / 2595) - 1);
}

function buildMelFilters(): MelFilter[] {
  const filters: MelFilter[] = [];
  const lowMel = hzToMel(60);
  const highMel = hzToMel(7600);
  const edges: number[] = [];
  for (let i = 0; i <= WAKE_MEL_BANDS + 1; i++) {
    const mel = lowMel + ((highMel - lowMel) * i) / (WAKE_MEL_BANDS + 1);
    edges.push((melToHz(mel) * FFT_SIZE) / WAKE_SAMPLE_RATE);
  }
  for (let b = 0; b < WAKE_MEL_BANDS; b++) {
    // Only bins inside the triangle [edges[b], edges[b+2]] contribute; clamp to >= 0
    // so bins below the lower edge never subtract energy (log-mel must stay finite).
    const start = Math.max(0, Math.ceil(edges[b]));
    const center = edges[b + 1];
    const right = Math.min(Math.floor(edges[b + 2]), FFT_SIZE / 2);
    const length = Math.max(0, right - start + 1);
    const weights = new Float64Array(length);
    for (let k = start; k <= right; k++) {
      const weight =
        k <= center
          ? (k - edges[b]) / Math.max(1e-9, center - edges[b])
          : (edges[b + 2] - k) / Math.max(1e-9, edges[b + 2] - center);
      weights[k - start] = Math.max(0, weight);
    }
    filters.push({ start, weights });
  }
  return filters;
}

const melFilters = buildMelFilters();

/** In-place iterative radix-2 FFT on Float64Array re/im of length FFT_SIZE. */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = (-2 * Math.PI) / len;
    const wRe = Math.cos(angle);
    const wIm = Math.sin(angle);
    for (let i = 0; i < n; i += len) {
      let curRe = 1;
      let curIm = 0;
      for (let j = 0; j < len / 2; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + len / 2] * curRe - im[i + j + len / 2] * curIm;
        const vIm = re[i + j + len / 2] * curIm + im[i + j + len / 2] * curRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + len / 2] = uRe - vRe;
        im[i + j + len / 2] = uIm - vIm;
        const nextRe = curRe * wRe - curIm * wIm;
        curIm = curRe * wIm + curIm * wRe;
        curRe = nextRe;
      }
    }
  }
}

const reBuf = new Float64Array(FFT_SIZE);
const imBuf = new Float64Array(FFT_SIZE);
const powerBuf = new Float64Array(FFT_SIZE / 2 + 1);

/** Log-mel spectrogram: returns frames × WAKE_MEL_BANDS (flat, float32). */
export function logMelFrames(samples: Float32Array): { frameCount: number; data: Float32Array } {
  const usable = samples.length >= WAKE_FRAME_LEN ? 1 + Math.floor((samples.length - WAKE_FRAME_LEN) / WAKE_HOP_LEN) : 1;
  const frameCount = usable;
  const data = new Float32Array(frameCount * WAKE_MEL_BANDS);
  let prevSample = 0;
  for (let f = 0; f < frameCount; f++) {
    const offset = f * WAKE_HOP_LEN;
    reBuf.fill(0);
    imBuf.fill(0);
    for (let i = 0; i < WAKE_FRAME_LEN; i++) {
      const idx = offset + i;
      const x = idx < samples.length ? samples[idx] : 0;
      const emphasized = x - 0.97 * prevSample;
      prevSample = x;
      reBuf[i] = emphasized * hann[i];
    }
    fft(reBuf, imBuf);
    for (let k = 0; k <= FFT_SIZE / 2; k++) powerBuf[k] = reBuf[k] * reBuf[k] + imBuf[k] * imBuf[k];
    for (let b = 0; b < WAKE_MEL_BANDS; b++) {
      const filter = melFilters[b];
      let energy = 0;
      for (let k = 0; k < filter.weights.length; k++) energy += filter.weights[k] * powerBuf[filter.start + k];
      data[f * WAKE_MEL_BANDS + b] = Math.log(energy + LOG_MEL_FLOOR);
    }
  }
  return { frameCount, data };
}

/**
 * Extracts a normalized WAKE_FEATURE_DIM vector from 16 kHz mono audio.
 * Audio longer than the wake window is center-cropped, shorter is zero-padded.
 */
export function extractWakeFeature(audio: Float32Array): Float32Array {
  let window: Float32Array;
  if (audio.length === WAKE_WINDOW_SAMPLES) {
    window = audio;
  } else if (audio.length > WAKE_WINDOW_SAMPLES) {
    const start = Math.floor((audio.length - WAKE_WINDOW_SAMPLES) / 2);
    window = audio.subarray(start, start + WAKE_WINDOW_SAMPLES);
  } else {
    window = new Float32Array(WAKE_WINDOW_SAMPLES);
    window.set(audio);
  }
  const { frameCount, data } = logMelFrames(window);
  const framesPerBin = WAKE_FEATURE_FRAMES / WAKE_TIME_BINS;
  const out = new Float32Array(WAKE_FEATURE_DIM);
  let outIdx = 0;
  for (let bin = 0; bin < WAKE_TIME_BINS; bin++) {
    const f0 = Math.floor(bin * framesPerBin);
    const f1 = Math.min(frameCount, Math.floor((bin + 1) * framesPerBin));
    const count = Math.max(1, f1 - f0);
    for (let b = 0; b < WAKE_MEL_BANDS; b++) {
      let sum = 0;
      for (let f = f0; f < f1; f++) sum += data[f * WAKE_MEL_BANDS + b];
      out[outIdx++] = sum / count;
    }
  }
  // Per-vector standardization makes the classifier robust to microphone gain.
  let mean = 0;
  for (let i = 0; i < out.length; i++) mean += out[i];
  mean /= out.length;
  let variance = 0;
  for (let i = 0; i < out.length; i++) {
    const d = out[i] - mean;
    variance += d * d;
  }
  const std = Math.sqrt(variance / out.length) + 1e-5;
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - mean) / std;
  return out;
}
