// Word-level keyword matching for transcript-based start/stop triggers.
// Punctuation and casing are ignored; German umlauts stay significant.

export interface KeywordMatch {
  /** Character range in the original text covering the matched keyword. */
  start: number;
  end: number;
  before: string;
  after: string;
}

interface WordToken {
  text: string;
  start: number;
  end: number;
}

function tokenize(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const re = /[\p{L}\p{N}]+/gu;
  for (let match = re.exec(text); match !== null; match = re.exec(text)) {
    tokens.push({ text: match[0].toLowerCase(), start: match.index, end: match.index + match[0].length });
  }
  return tokens;
}

export function keywordWords(keyword: string): string[] {
  return tokenize(keyword).map((t) => t.text);
}

/** Finds the first whole-word occurrence of `keyword` in `text`. */
export function findKeyword(text: string, keyword: string): KeywordMatch | null {
  const kw = keywordWords(keyword);
  if (!kw.length) return null;
  const tokens = tokenize(text);
  outer: for (let i = 0; i + kw.length <= tokens.length; i++) {
    for (let k = 0; k < kw.length; k++) {
      if (tokens[i + k].text !== kw[k]) continue outer;
    }
    const first = tokens[i];
    const last = tokens[i + kw.length - 1];
    return {
      start: first.start,
      end: last.end,
      before: text.slice(0, first.start),
      after: text.slice(last.end),
    };
  }
  return null;
}

/** True if the keyword starts at the first spoken word of the text. */
export function startsWithKeyword(text: string, keyword: string): KeywordMatch | null {
  const kw = keywordWords(keyword);
  if (!kw.length) return null;
  const tokens = tokenize(text);
  if (tokens.length < kw.length) return null;
  for (let k = 0; k < kw.length; k++) {
    if (tokens[k].text !== kw[k]) return null;
  }
  const first = tokens[0];
  const last = tokens[kw.length - 1];
  return { start: first.start, end: last.end, before: '', after: text.slice(last.end) };
}

/** True if the keyword is the last spoken words of the text (ignoring trailing punctuation). */
export function endsWithKeyword(text: string, keyword: string): KeywordMatch | null {
  const kw = keywordWords(keyword);
  if (!kw.length) return null;
  const tokens = tokenize(text);
  if (tokens.length < kw.length) return null;
  const offset = tokens.length - kw.length;
  for (let k = 0; k < kw.length; k++) {
    if (tokens[offset + k].text !== kw[k]) return null;
  }
  const first = tokens[offset];
  const last = tokens[tokens.length - 1];
  return {
    start: first.start,
    end: last.end,
    before: text.slice(0, first.start),
    after: text.slice(last.end),
  };
}

/** Removes a keyword (first occurrence) from the text. */
export function removeKeyword(text: string, keyword: string): string {
  const match = findKeyword(text, keyword);
  if (!match) return text;
  return `${match.before} ${match.after}`.replace(/\s+/g, ' ').trim();
}

/** Cleans transcript whitespace and leading punctuation. */
export function cleanTranscript(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.;:!?–-]+/, '')
    .trim();
}
