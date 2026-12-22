import { t } from '../i18n';
import { WAKE_FEATURE_DIM } from './features';

export interface WakeTrainingSample {
  features: Float32Array;
  label: 0 | 1;
  /** Source clip id when the sample was derived from a recorded/TTS clip. */
  clipId?: string;
}

export interface WakeClipScore {
  id: string;
  label: 0 | 1;
  /** Worst score of the clip's training variants: min for positives, max for negatives. */
  score: number;
}

export interface WakeModelMetrics {
  samples: number;
  positives: number;
  negatives: number;
  valAccuracy: number;
  minPositiveScore: number;
  maxNegativeScore: number;
  finalLoss: number;
  /** Per-clip worst score, so the UI can point at the recordings that break separation. */
  clipScores?: WakeClipScore[];
}

export interface WakeModelData {
  version: 1;
  keyword: string;
  inputDim: number;
  hidden: number;
  /** Base64 Float32Array [hidden][inputDim]. */
  w1: string;
  /** Base64 Float32Array [hidden]. */
  b1: string;
  /** Base64 Float32Array [hidden]. */
  w2: string;
  b2: number;
  threshold: number;
  trainedAt: number;
  metrics: WakeModelMetrics;
  /** Clip ids the model was trained on (used to detect stale models). */
  trainedClipIds?: string[];
}

export interface TrainOptions {
  hidden?: number;
  epochs?: number;
  learningRate?: number;
  batchSize?: number;
  seed?: number;
}

function f32ToBase64(values: Float32Array): string {
  const bytes = new Uint8Array(values.buffer, values.byteOffset, values.byteLength);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToF32(text: string): Float32Array {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Float32Array(bytes.buffer);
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

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const e = Math.exp(z);
  return e / (1 + e);
}

export class WakeModel {
  readonly inputDim: number;
  readonly hidden: number;
  readonly w1: Float32Array;
  readonly b1: Float32Array;
  readonly w2: Float32Array;
  readonly b2: number;

  constructor(readonly data: WakeModelData) {
    this.inputDim = data.inputDim;
    this.hidden = data.hidden;
    this.w1 = base64ToF32(data.w1);
    this.b1 = base64ToF32(data.b1);
    this.w2 = base64ToF32(data.w2);
    this.b2 = data.b2;
  }

  predict(features: Float32Array): number {
    return this.score(features, this.w1, this.b1, this.w2, this.b2);
  }

  private score(x: Float32Array, w1: Float32Array, b1: Float32Array, w2: Float32Array, b2: number): number {
    let z = b2;
    for (let j = 0; j < this.hidden; j++) {
      let sum = b1[j];
      const row = j * this.inputDim;
      for (let i = 0; i < this.inputDim; i++) sum += w1[row + i] * x[i];
      if (sum > 0) z += w2[j] * sum;
    }
    return sigmoid(z);
  }
}

interface InternalWeights {
  w1: Float64Array;
  b1: Float64Array;
  w2: Float64Array;
  b2: number;
  hidden: number;
  inputDim: number;
}

function scoresFor(weights: InternalWeights, samples: WakeTrainingSample[]): number[] {
  const hidden = weights.hidden;
  const inputDim = weights.inputDim;
  return samples.map((sample) => {
    let z = weights.b2;
    for (let j = 0; j < hidden; j++) {
      let sum = weights.b1[j];
      const row = j * inputDim;
      for (let i = 0; i < inputDim; i++) sum += weights.w1[row + i] * sample.features[i];
      if (sum > 0) z += weights.w2[j] * sum;
    }
    return sigmoid(z);
  });
}

/** Trains a small MLP (640→24→1) with Adam, deterministic split and threshold calibration. */
export function trainWakeModel(samples: WakeTrainingSample[], keyword: string, opts: TrainOptions = {}): WakeModelData {
  const positives = samples.filter((s) => s.label === 1).length;
  const negatives = samples.length - positives;
  if (positives < 2) throw new Error(t('At least 2 positive examples are required for training.'));
  if (negatives < 2) throw new Error(t('At least 2 negative/background examples are required for training.'));
  const inputDim = samples[0].features.length;
  if (inputDim !== WAKE_FEATURE_DIM) throw new Error(t('Unexpected feature dimension: {dim}', { dim: inputDim }));

  const hidden = opts.hidden ?? 24;
  const epochs = opts.epochs ?? 90;
  const lr = opts.learningRate ?? 0.015;
  const batchSize = opts.batchSize ?? 16;
  const rand = mulberry32(opts.seed ?? 1337);

  const order = samples.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const shuffled = order.map((i) => samples[i]);
  const valCount = Math.max(2, Math.floor(shuffled.length * 0.2));
  const val = shuffled.slice(0, valCount);
  const train = shuffled.slice(valCount);
  if (train.length < 2) train.push(...shuffled.slice(0, 2));

  const init = (n: number, scale: number) => {
    const arr = new Float64Array(n);
    for (let i = 0; i < n; i++) arr[i] = (rand() * 2 - 1) * scale;
    return arr;
  };
  const weights: InternalWeights = {
    inputDim,
    hidden,
    w1: init(hidden * inputDim, Math.sqrt(2 / inputDim)),
    b1: new Float64Array(hidden),
    w2: init(hidden, Math.sqrt(2 / hidden)),
    b2: 0,
  };

  // Adam moments.
  const mW1 = new Float64Array(weights.w1.length);
  const vW1 = new Float64Array(weights.w1.length);
  const mB1 = new Float64Array(hidden);
  const vB1 = new Float64Array(hidden);
  const mW2 = new Float64Array(hidden);
  const vW2 = new Float64Array(hidden);
  let mB2 = 0;
  let vB2 = 0;

  const gW1 = new Float64Array(weights.w1.length);
  const gB1 = new Float64Array(hidden);
  const gW2 = new Float64Array(hidden);
  let gB2 = 0;
  const hiddenAct = new Float64Array(hidden);
  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;
  let step = 0;
  let finalLoss = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    // Deterministic shuffle of the training split per epoch.
    const trainOrder = train.map((_, i) => i);
    for (let i = trainOrder.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [trainOrder[i], trainOrder[j]] = [trainOrder[j], trainOrder[i]];
    }
    let epochLoss = 0;
    for (let bStart = 0; bStart < trainOrder.length; bStart += batchSize) {
      const bEnd = Math.min(trainOrder.length, bStart + batchSize);
      const count = bEnd - bStart;
      gW1.fill(0);
      gB1.fill(0);
      gW2.fill(0);
      gB2 = 0;
      for (let b = bStart; b < bEnd; b++) {
        const sample = train[trainOrder[b]];
        const x = sample.features;
        for (let j = 0; j < hidden; j++) {
          let sum = weights.b1[j];
          const row = j * inputDim;
          for (let i = 0; i < inputDim; i++) sum += weights.w1[row + i] * x[i];
          hiddenAct[j] = Math.max(sum, 0);
        }
        let z = weights.b2;
        for (let j = 0; j < hidden; j++) z += weights.w2[j] * hiddenAct[j];
        const p = sigmoid(z);
        epochLoss += -(sample.label * Math.log(p + 1e-9) + (1 - sample.label) * Math.log(1 - p + 1e-9));
        const dz = (p - sample.label) / count;
        gB2 += dz;
        for (let j = 0; j < hidden; j++) {
          gW2[j] += dz * hiddenAct[j];
          if (hiddenAct[j] <= 0) continue;
          const dh = dz * weights.w2[j];
          gB1[j] += dh;
          const row = j * inputDim;
          const gRow = row;
          for (let i = 0; i < inputDim; i++) gW1[gRow + i] += dh * x[i];
        }
      }
      step++;
      const update = (w: Float64Array, g: Float64Array, m: Float64Array, v: Float64Array) => {
        for (let i = 0; i < w.length; i++) {
          const grad = g[i] + 1e-4 * w[i];
          m[i] = beta1 * m[i] + (1 - beta1) * grad;
          v[i] = beta2 * v[i] + (1 - beta2) * grad * grad;
          const mHat = m[i] / (1 - beta1 ** step);
          const vHat = v[i] / (1 - beta2 ** step);
          w[i] -= (lr * mHat) / (Math.sqrt(vHat) + eps);
        }
      };
      update(weights.w1, gW1, mW1, vW1);
      update(weights.b1, gB1, mB1, vB1);
      update(weights.w2, gW2, mW2, vW2);
      mB2 = beta1 * mB2 + (1 - beta1) * gB2;
      vB2 = beta2 * vB2 + (1 - beta2) * gB2 * gB2;
      weights.b2 -= (lr * (mB2 / (1 - beta1 ** step))) / (Math.sqrt(vB2 / (1 - beta2 ** step)) + eps);
    }
    finalLoss = epochLoss / Math.max(1, trainOrder.length);
  }

  // Calibrate the threshold: grid-search balanced accuracy on the held-out split,
  // then take the midpoint of the best plateau (not its lowest edge) so scores on
  // unseen audio need a clear margin. If positives and negatives are fully separated,
  // use the midpoint between the worst positive and the worst negative.
  const valScores = scoresFor(weights, val);
  const valPos = val.filter((s) => s.label === 1).length;
  const valNeg = val.length - valPos;
  let threshold = 0.5;
  let bestBalanced = -1;
  const plateaus: number[] = [];
  for (let t = 0.15; t <= 0.951; t += 0.025) {
    let tp = 0;
    let tn = 0;
    for (let i = 0; i < val.length; i++) {
      if (val[i].label === 1 ? valScores[i] >= t : valScores[i] < t) {
        if (val[i].label === 1) tp++;
        else tn++;
      }
    }
    const balanced = (valPos ? tp / valPos : 1) * 0.5 + (valNeg ? tn / valNeg : 1) * 0.5;
    if (balanced > bestBalanced + 1e-9) {
      bestBalanced = balanced;
      plateaus.length = 0;
      plateaus.push(t);
    } else if (Math.abs(balanced - bestBalanced) <= 1e-9) {
      plateaus.push(t);
    }
  }
  threshold = Math.min(0.85, Math.max(0.2, plateaus[Math.floor(plateaus.length / 2)] ?? 0.5));

  const allScores = scoresFor(weights, samples);
  let minPositive = 1;
  let maxNegative = 0;
  const clipScoreMap = new Map<string, WakeClipScore>();
  for (let i = 0; i < samples.length; i++) {
    if (samples[i].label === 1) minPositive = Math.min(minPositive, allScores[i]);
    else maxNegative = Math.max(maxNegative, allScores[i]);
    const clipId = samples[i].clipId;
    if (!clipId) continue;
    const previous = clipScoreMap.get(clipId);
    if (!previous) {
      clipScoreMap.set(clipId, { id: clipId, label: samples[i].label, score: allScores[i] });
    } else if (samples[i].label === 1) {
      previous.score = Math.min(previous.score, allScores[i]);
    } else {
      previous.score = Math.max(previous.score, allScores[i]);
    }
  }
  const clipScores = Array.from(clipScoreMap.values()).map((entry) => ({
    ...entry,
    score: Math.round(entry.score * 1000) / 1000,
  }));
  if (minPositive > maxNegative + 1e-6) {
    // Cap at 0.85 so sliding-window audio of a seen keyword (whose features are
    // slightly shifted) still crosses the threshold. Only lower the threshold
    // to the midpoint when the gap is meaningful; for tiny scores (e.g. all
    // negatives ≤ 0.001, one hard positive 0.004) keep the calibrated threshold
    // and let the UI treat that one outlier as a model miss instead of disabling
    // the whole model.
    const midpoint = (minPositive + maxNegative) / 2;
    if (midpoint >= 0.05) threshold = Math.min(0.85, midpoint);
  }
  let correct = 0;
  for (let i = 0; i < val.length; i++) {
    if ((valScores[i] >= threshold ? 1 : 0) === val[i].label) correct++;
  }

  const data: WakeModelData = {
    version: 1,
    keyword,
    inputDim,
    hidden,
    w1: f32ToBase64(Float32Array.from(weights.w1)),
    b1: f32ToBase64(Float32Array.from(weights.b1)),
    w2: f32ToBase64(Float32Array.from(weights.w2)),
    b2: weights.b2,
    threshold: Math.round(Math.min(0.85, Math.max(0.2, threshold)) * 1000) / 1000,
    trainedAt: Date.now(),
    metrics: {
      samples: samples.length,
      positives,
      negatives,
      valAccuracy: Math.round((correct / Math.max(1, val.length)) * 1000) / 1000,
      minPositiveScore: Math.round(minPositive * 1000) / 1000,
      maxNegativeScore: Math.round(maxNegative * 1000) / 1000,
      finalLoss: Math.round(finalLoss * 10000) / 10000,
      clipScores,
    },
  };
  return data;
}
