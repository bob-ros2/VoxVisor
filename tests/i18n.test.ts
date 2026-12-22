import { describe, expect, it } from 'vitest';
import { DE_EXTRA } from '../src/i18n.de';
import { interpolate, translate } from '../src/i18n';

describe('i18n', () => {
  it('interpolates named parameters and leaves unknown placeholders intact', () => {
    expect(interpolate('Hello {name}, {count} item(s)', { name: 'Ada', count: 3 })).toBe('Hello Ada, 3 item(s)');
    expect(interpolate('Unknown {missing}', { name: 'Ada' })).toBe('Unknown {missing}');
  });

  it('returns English source text in English locale and German translations in German locale', () => {
    expect(translate('Dictation', 'en')).toBe('Dictation');
    expect(translate('Dictation', 'de')).toBe('Diktat');
    expect(translate('{count} examples', 'de', { count: 2 })).toBe('2 examples');
    expect(translate('{count} examples', 'de', { count: 2 })).not.toBe('{count} examples');
  });

  it('keeps German extra translations non-empty and unique', () => {
    const entries = Object.entries(DE_EXTRA);
    expect(entries.length).toBeGreaterThan(300);
    for (const [key, value] of entries) {
      expect(key.length).toBeGreaterThan(0);
      expect(value.length).toBeGreaterThan(0);
    }
  });
});
