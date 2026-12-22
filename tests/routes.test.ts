import { describe, expect, it } from 'vitest';
import { LEGACY_ROUTE_ALIASES, ROUTE_IDS, resolveRoute } from '../src/routes';

describe('route endpoints', () => {
  it('exposes only English route ids', () => {
    expect(ROUTE_IDS).toEqual(['hub', 'dictation', 'speech', 'training', 'vision', 'agent']);
  });

  it('accepts canonical English hashes', () => {
    expect(resolveRoute('#/dictation')).toEqual({ route: 'dictation', canonicalHash: null });
    expect(resolveRoute('#/speech?text=hello')).toEqual({ route: 'speech', canonicalHash: null });
    expect(resolveRoute('#/')).toEqual({ route: 'hub', canonicalHash: null });
  });

  it('redirects old non-English routes to their English equivalents', () => {
    expect(LEGACY_ROUTE_ALIASES).toEqual({ diktat: 'dictation', sprache: 'speech' });
    expect(resolveRoute('#/diktat')).toEqual({ route: 'dictation', canonicalHash: '#/dictation' });
    expect(resolveRoute('#/sprache?text=hello')).toEqual({
      route: 'speech',
      canonicalHash: '#/speech?text=hello',
    });
  });

  it('falls back to the hub for unknown hashes', () => {
    expect(resolveRoute('#/unknown')).toEqual({ route: 'hub', canonicalHash: null });
    expect(resolveRoute('')).toEqual({ route: 'hub', canonicalHash: null });
  });
});
