/** Search matching for tiles: name + description only (NFKD also folds
 *  ligatures/fullwidth forms, e.g. \uFB01 -> fi). Never the sr-only
 *  "(opens in browser)" note or monogram), accent/case-insensitive. */
// Letters NFD does not decompose (ß, ø, æ…) would never match their
// typed-out forms ("strasse", "soren") without an explicit fold.
const FOLDS: Record<string, string> = {
  ß: 'ss', ø: 'o', æ: 'ae', œ: 'oe', đ: 'd', ð: 'd', ł: 'l', þ: 'th', ς: 'σ',
  ħ: 'h', ŋ: 'n', ı: 'i', ƒ: 'f', ŧ: 't', ĸ: 'k', ſ: 's',
};
export const normalizeSearch = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[ßøæœđðłþςħŋıƒŧĸſ]/g, (ch) => FOLDS[ch])
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    // Punctuation is a separator, not part of the word: "g-space" and
    // "markdown-studio" must match the spaced names (and vice versa).
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    // "g  space" (double space / tab) must match the single-spaced text.
    .replace(/\s+/g, ' ')
    .trim();

export const tileSearchText = (name: string, description: string): string =>
  normalizeSearch(`${name} ${description}`);

/** Smart search: token-AND, spaceless, and subsequence ("gspc", "inkfrg")
 *  so fast/skipped-letter typing still finds the tile. Both args are
 *  already normalizeSearch()ed. */
export const matchesSearch = (text: string, query: string): boolean => {
  const tokens = query.split(' ').filter(Boolean);
  if (tokens.length === 0) return true;
  const squashed = text.replace(/ /g, '');
  if (squashed.includes(query.replace(/ /g, ''))) return true;
  return tokens.every((token) => {
    if (text.includes(token)) return true;
    if (token.length < 3) return false;
    let i = 0;
    for (const ch of squashed) if (ch === token[i]) i += 1;
    return i >= token.length;
  });
};
