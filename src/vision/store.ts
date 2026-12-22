// Known-face descriptors (128-d face-api embeddings) persisted locally in the browser.
import { t } from '../i18n';

export interface KnownFace {
  name: string;
  descriptors: number[][];
  createdAt: number;
}

const STORAGE_KEY = 'voxvisor.vision.faces.v1';
const MAX_DESCRIPTORS_PER_NAME = 8;

export function loadKnownFaces(): KnownFace[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as KnownFace[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (face) =>
        typeof face?.name === 'string' &&
        face.name.trim().length > 0 &&
        Array.isArray(face.descriptors) &&
        face.descriptors.every((descriptor) => Array.isArray(descriptor) && descriptor.length > 0),
    );
  } catch {
    return [];
  }
}

export function saveKnownFaces(faces: KnownFace[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(faces));
  } catch {
    /* storage full or disabled */
  }
}

export function addKnownFaceDescriptor(faces: KnownFace[], name: string, descriptor: ArrayLike<number>): { faces: KnownFace[]; count: number } {
  const trimmed = name.trim();
  if (!trimmed) throw new Error(t('Please enter a name.'));
  const vector = Array.from(descriptor, Number);
  const next = faces.map((face) => ({ ...face, descriptors: face.descriptors.map((d) => d.slice()) }));
  const existing = next.find((face) => face.name.toLowerCase() === trimmed.toLowerCase());
  if (existing) {
    existing.descriptors.push(vector);
    if (existing.descriptors.length > MAX_DESCRIPTORS_PER_NAME) {
      existing.descriptors = existing.descriptors.slice(-MAX_DESCRIPTORS_PER_NAME);
    }
    return { faces: next, count: existing.descriptors.length };
  }
  next.push({ name: trimmed, descriptors: [vector], createdAt: Date.now() });
  return { faces: next, count: 1 };
}

export function removeKnownFace(faces: KnownFace[], name: string): KnownFace[] {
  const lower = name.trim().toLowerCase();
  return faces.filter((face) => face.name.toLowerCase() !== lower);
}
