/**
 * First user-perceived character of a name, for monograms/initials.
 * [...name][0] splits flag emoji, ZWJ sequences and combining marks
 * (e.g. a Hindi name starting with a conjunct) into broken halves.
 */
export function firstGrapheme(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const segment = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(trimmed)[Symbol.iterator]().next().value;
    if (segment) return segment.segment;
  } catch { /* older engine: fall through to code point */ }
  return [...trimmed][0] ?? '';
}

/** Tile monogram: first grapheme, uppercased, still one grapheme (ß -> S, not SS). */
export function monogramFor(name: string): string {
  return firstGrapheme((firstGrapheme(name) || '?').toUpperCase()) || '?';
}
