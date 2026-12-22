import { describe, expect, it } from 'vitest';
import {
  cleanTranscript,
  endsWithKeyword,
  findKeyword,
  removeKeyword,
  startsWithKeyword,
} from '../src/dictation/keywords';

describe('keyword matching', () => {
  it('finds keywords case-insensitively with punctuation around them', () => {
    const match = findKeyword('Hey Hub, wie geht es dir?', 'hey hub');
    expect(match).not.toBeNull();
    expect(match!.before.trim()).toBe('');
    expect(match!.after.replace(/^[,\s]+/, '')).toBe('wie geht es dir?');
  });

  it('matches whole words only', () => {
    expect(findKeyword('Hey Hubraum ist schön', 'Hey Hub')).toBeNull();
    expect(findKeyword('Sage Hey Hubraum', 'Hey Hub')).toBeNull();
    expect(findKeyword('Sage Hey Hub, bitte', 'Hey Hub')).not.toBeNull();
  });

  it('handles umlauts and multi-word keywords', () => {
    const match = findKeyword('Bitte jetzt das Stopp-Wort „Stopp Diktat“ sagen.', 'Stopp Diktat');
    expect(match).not.toBeNull();
    expect(match!.before).toContain('Stopp-Wort');
    expect(findKeyword('Größere Änderung', 'größere änderung')).not.toBeNull();
  });

  it('detects start keyword at the beginning after punctuation', () => {
    const match = startsWithKeyword('Hey Hub, erzähl mal etwas.', 'Hey Hub');
    expect(match).not.toBeNull();
    expect(cleanTranscript(match!.after)).toBe('erzähl mal etwas.');
    expect(startsWithKeyword('„Hey Hub“, erzähl mal etwas.', 'Hey Hub')).not.toBeNull();
    expect(startsWithKeyword('Bitte Hey Hub sagen', 'Hey Hub')).toBeNull();
  });

  it('detects stop keyword at the end ignoring trailing punctuation', () => {
    expect(endsWithKeyword('Das war der Text. Stopp Diktat!', 'Stopp Diktat')).not.toBeNull();
    expect(endsWithKeyword('Stopp Diktat und weiter', 'Stopp Diktat')).toBeNull();
  });

  it('removes a keyword and cleans transcripts', () => {
    expect(removeKeyword('Hey Hub wie geht es dir', 'Hey Hub')).toBe('wie geht es dir');
    expect(cleanTranscript('  , hallo   Welt.  ')).toBe('hallo Welt.');
  });
});
