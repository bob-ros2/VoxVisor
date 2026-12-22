import { describe, expect, it } from 'vitest';
import { WakeDetector } from '../src/wake/detector';
import {
  extractWakeFeature,
  WAKE_FEATURE_DIM,
  WAKE_SAMPLE_RATE,
  WAKE_WINDOW_SAMPLES,
} from '../src/wake/features';
import { trainWakeModel, WakeModel, type WakeTrainingSample } from '../src/wake/model';
import { buildTrainingSamples, clipRms, WAKE_MIN_CLIP_RMS, type WakeClip } from '../src/wake/trainer';

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Synthetic "keyword" audio: a distinctive tone/chirp pattern over the center of the clip. */
function synthClip(pattern: number[], lengthSamples = Math.floor(1.6 * WAKE_SAMPLE_RATE), seed = 1): Float32Array {
  const rand = seededRandom(seed);
  const samples = new Float32Array(lengthSamples);
  const start = Math.floor(lengthSamples * 0.28);
  const step = Math.floor(lengthSamples * 0.16);
  for (let i = 0; i < lengthSamples; i++) {
    samples[i] = (rand() - 0.5) * 0.004;
  }
  for (let p = 0; p < pattern.length; p++) {
    const freq = pattern[p];
    const from = start + p * step;
    const to = Math.min(lengthSamples, from + step);
    for (let i = from; i < to; i++) {
      const t = (i - from) / WAKE_SAMPLE_RATE;
      const envelope = Math.sin((Math.PI * (i - from)) / (to - from)) ** 0.5;
      samples[i] += 0.35 * envelope * (Math.sin(2 * Math.PI * freq * t) + 0.4 * Math.sin(2 * Math.PI * freq * 2.01 * t));
    }
  }
  return samples;
}

function makeClips(): WakeClip[] {
  const positivePattern = [320, 880, 520];
  const negativePattern = [1300, 1750, 1500];
  const clips: WakeClip[] = [];
  for (let i = 0; i < 3; i++) {
    clips.push({
      id: `pos-${i}`,
      label: 1,
      source: 'mic',
      samples: synthClip(positivePattern, undefined, 100 + i),
      createdAt: Date.now(),
    });
  }
  for (let i = 0; i < 4; i++) {
    clips.push({
      id: `neg-${i}`,
      label: 0,
      source: 'mic',
      samples: synthClip(negativePattern, undefined, 200 + i),
      createdAt: Date.now(),
    });
  }
  clips.push({
    id: 'bg',
    label: 0,
    source: 'background',
    samples: synthClip([], Math.floor(4 * WAKE_SAMPLE_RATE), 300),
    createdAt: Date.now(),
  });
  return clips;
}

describe('wake-word features', () => {
  it('extracts finite, normalized features of fixed dimension', () => {
    const audio = synthClip([440, 660], WAKE_WINDOW_SAMPLES, 7);
    const feature = extractWakeFeature(audio);
    expect(feature.length).toBe(WAKE_FEATURE_DIM);
    expect(Array.from(feature).every((v) => Number.isFinite(v))).toBe(true);
    let mean = 0;
    for (const v of feature) mean += v;
    mean /= feature.length;
    expect(Math.abs(mean)).toBeLessThan(1e-3);
  });

  it('produces different features for different patterns', () => {
    const a = extractWakeFeature(synthClip([320, 880, 520], WAKE_WINDOW_SAMPLES, 11));
    const b = extractWakeFeature(synthClip([1300, 1750, 1500], WAKE_WINDOW_SAMPLES, 12));
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i]);
    expect(diff / a.length).toBeGreaterThan(0.4);
  });
});

describe('wake-word training and inference', () => {
  it('ignores near-silent non-background clips and reports their level', () => {
    const clean = makeClips();
    const silence = new Float32Array(Math.floor(1.6 * WAKE_SAMPLE_RATE));
    const withSilence = [...clean, { id: 'quiet-pos', label: 1 as const, source: 'mic' as const, samples: silence, createdAt: Date.now() }];
    expect(clipRms(silence)).toBe(0);
    expect(buildTrainingSamples(withSilence, { augment: 2 }).length).toBe(buildTrainingSamples(clean, { augment: 2 }).length);
    // Background clips may be quiet and must still contribute negatives.
    const quietBackground = { id: 'quiet-bg', label: 0 as const, source: 'background' as const, samples: silence, createdAt: Date.now() };
    const bgSamples = buildTrainingSamples([quietBackground]);
    expect(bgSamples.length).toBeGreaterThan(0);
    expect(bgSamples.every((sample) => sample.label === 0)).toBe(true);
    expect(WAKE_MIN_CLIP_RMS).toBeGreaterThan(0);
  });
  it('trains a small classifier that separates positives from negatives', () => {
    const samples: WakeTrainingSample[] = buildTrainingSamples(makeClips(), { augment: 6 });
    expect(samples.filter((s) => s.label === 1).length).toBeGreaterThan(5);
    expect(samples.filter((s) => s.label === 0).length).toBeGreaterThan(5);
    const data = trainWakeModel(samples, 'Hey Hub', { epochs: 60 });
    expect(data.inputDim).toBe(WAKE_FEATURE_DIM);
    expect(data.threshold).toBeGreaterThan(0.15);
    expect(data.threshold).toBeLessThan(0.96);
    expect(data.metrics.valAccuracy).toBeGreaterThanOrEqual(0.7);
    expect(data.metrics.clipScores?.length).toBe(makeClips().length);
    expect(data.metrics.clipScores?.some((clip) => clip.label === 1)).toBe(true);
    expect(data.metrics.clipScores?.some((clip) => clip.label === 0)).toBe(true);

    const model = new WakeModel(JSON.parse(JSON.stringify(data)));
    const positiveScore = model.predict(extractWakeFeature(synthClip([320, 880, 520], WAKE_WINDOW_SAMPLES, 900)));
    const negativeScore = model.predict(extractWakeFeature(synthClip([1300, 1750, 1500], WAKE_WINDOW_SAMPLES, 901)));
    expect(positiveScore).toBeGreaterThan(data.threshold);
    expect(negativeScore).toBeLessThan(data.threshold);
  });

  it('rejects insufficient training data with a clear error', () => {
    const samples: WakeTrainingSample[] = [
      { features: new Float32Array(WAKE_FEATURE_DIM), label: 1 },
      { features: new Float32Array(WAKE_FEATURE_DIM), label: 1 },
      { features: new Float32Array(WAKE_FEATURE_DIM), label: 0 },
      { features: new Float32Array(WAKE_FEATURE_DIM), label: 0 },
    ];
    const data = trainWakeModel(samples, 'Test', { epochs: 2 });
    expect(data.metrics.samples).toBe(4);
    expect(() => trainWakeModel([samples[0]], 'Test')).toThrow(/positive examples/i);
  });

  it('triggers the detector on keyword audio and ignores other audio', () => {
    const data = trainWakeModel(buildTrainingSamples(makeClips(), { augment: 6 }), 'Hey Hub', { epochs: 60 });
    const model = new WakeModel(data);
    const silence = new Float32Array(WAKE_SAMPLE_RATE);

    const run = (clip: Float32Array) => {
      const detector = new WakeDetector(model);
      const stream = new Float32Array(silence.length + clip.length + silence.length);
      stream.set(clip, silence.length);
      let now = 0;
      let triggered = false;
      for (let offset = 0; offset < stream.length; offset += 1024) {
        const chunk = stream.subarray(offset, Math.min(stream.length, offset + 1024));
        now += (chunk.length / WAKE_SAMPLE_RATE) * 1000;
        const result = detector.push(chunk, now);
        if (result?.triggered) triggered = true;
      }
      return triggered;
    };

    expect(run(synthClip([320, 880, 520], undefined, 500))).toBe(true);
    expect(run(synthClip([1300, 1750, 1500], undefined, 501))).toBe(false);
  });
});
