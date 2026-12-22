import { describe, expect, it } from 'vitest';
import { estimateGaze, euclidean, matchKnownFace } from '../src/vision/logic';
import { addKnownFaceDescriptor, removeKnownFace, type KnownFace } from '../src/vision/store';

function landmarks(noseX: number, noseY: number): { x: number; y: number }[] {
  const points = Array.from({ length: 68 }, () => ({ x: 0.5, y: 0.5 }));
  for (let i = 36; i < 42; i++) points[i] = { x: 0.4, y: 0.4 };
  for (let i = 42; i < 48; i++) points[i] = { x: 0.6, y: 0.4 };
  points[30] = { x: noseX, y: noseY };
  return points;
}

describe('vision helpers', () => {
  it('computes euclidean distance and matches known faces under a threshold', () => {
    expect(euclidean([0, 0], [3, 4])).toBe(5);
    const known: KnownFace[] = [
      { name: 'Tommy', descriptors: [[1, 0, 0]], createdAt: 1 },
      { name: 'Anna', descriptors: [[0, 1, 0]], createdAt: 2 },
    ];
    expect(matchKnownFace(known, [0.99, 0.01, 0])?.name).toBe('Tommy');
    expect(matchKnownFace(known, [0, 0, 1])).toBeNull();
    expect(matchKnownFace([], [1, 0, 0])).toBeNull();
  });

  it('estimates gaze from nose position relative to the eyes', () => {
    expect(estimateGaze(landmarks(0.5, 0.52))).toBe('mitte');
    expect(estimateGaze(landmarks(0.3, 0.52))).toBe('links');
    expect(estimateGaze(landmarks(0.7, 0.52))).toBe('rechts');
    expect(estimateGaze(landmarks(0.5, 0.65))).toBe('unten');
    expect(estimateGaze(landmarks(0.5, 0.42))).toBe('oben');
  });

  it('adds, caps and removes face descriptors', () => {
    let faces: KnownFace[] = [];
    let result = addKnownFaceDescriptor(faces, 'Tommy', [1, 2, 3]);
    faces = result.faces;
    expect(result.count).toBe(1);
    // Case-insensitive name matching appends to the existing person.
    result = addKnownFaceDescriptor(faces, 'tommy', [4, 5, 6]);
    faces = result.faces;
    expect(faces.length).toBe(1);
    expect(result.count).toBe(2);
    for (let i = 0; i < 10; i++) {
      result = addKnownFaceDescriptor(faces, 'Tommy', [i, i, i]);
      faces = result.faces;
    }
    expect(result.count).toBe(8);
    expect(() => addKnownFaceDescriptor(faces, '   ', [1])).toThrow(/name/i);
    faces = removeKnownFace(faces, 'TOMMY');
    expect(faces).toHaveLength(0);
  });
});
