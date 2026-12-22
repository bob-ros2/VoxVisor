import type { KnownFace } from './store';
import { GAZE_LABELS_DE } from './types';

export const FACE_MATCH_THRESHOLD = 0.55;

export function euclidean(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let sum = 0;
  const length = Math.min(a.length, b.length);
  for (let i = 0; i < length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

export function matchKnownFace(
  known: KnownFace[],
  descriptor: ArrayLike<number>,
  threshold = FACE_MATCH_THRESHOLD,
): { name: string; distance: number } | null {
  let best: { name: string; distance: number } | null = null;
  for (const face of known) {
    for (const stored of face.descriptors) {
      const distance = euclidean(stored, descriptor);
      if (distance < threshold && (!best || distance < best.distance)) best = { name: face.name, distance };
    }
  }
  return best;
}

/** Estimates gaze direction from 68 face landmarks (nose tip relative to eye centers). */
export function estimateGaze(points: ArrayLike<{ x: number; y: number }>): string {
  if (points.length < 48) return 'mitte';
  const eyeCenter = (from: number, to: number) => {
    let x = 0;
    let y = 0;
    for (let i = from; i < to; i++) {
      x += points[i].x;
      y += points[i].y;
    }
    const count = to - from;
    return { x: x / count, y: y / count };
  };
  const left = eyeCenter(36, 42);
  const right = eyeCenter(42, 48);
  const nose = points[30];
  const eyeMidX = (left.x + right.x) / 2;
  const eyeMidY = (left.y + right.y) / 2;
  const interocular = Math.max(1e-6, Math.hypot(right.x - left.x, right.y - left.y));
  const yaw = (nose.x - eyeMidX) / interocular;
  const vertical = (nose.y - eyeMidY) / interocular;
  let horizontal = 'mitte';
  if (yaw < -0.16) horizontal = 'links';
  else if (yaw > 0.16) horizontal = 'rechts';
  let verticalLabel = '';
  if (vertical > 0.85) verticalLabel = 'unten';
  else if (vertical < 0.22) verticalLabel = 'oben';
  return verticalLabel ? `${horizontal === 'mitte' ? '' : `${horizontal}-`}${verticalLabel}` : horizontal;
}

export function gazeLabelDe(gaze: string): string {
  const parts = gaze.split('-');
  return parts.map((part) => GAZE_LABELS_DE[part] ?? part).join(' ');
}

export function boxArea(box: { w: number; h: number }): number {
  return box.w * box.h;
}

export function normalizeBox(x: number, y: number, width: number, height: number, frameW: number, frameH: number): { x: number; y: number; w: number; h: number } {
  const w = Math.max(1, frameW);
  const h = Math.max(1, frameH);
  const bx = Math.max(0, Math.min(1, x / w));
  const by = Math.max(0, Math.min(1, y / h));
  const bw = Math.max(0, Math.min(1 - bx, width / w));
  const bh = Math.max(0, Math.min(1 - by, height / h));
  return { x: bx, y: by, w: bw, h: bh };
}
