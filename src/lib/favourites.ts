/** Pinned favourite apps (this device only), stored as app ids — never URLs,
 *  so a stale/edited entry can only point at a tile the live config offers.
 *  Order is pin order (most recently pinned first). */
export const FAVOURITES_KEY = 'hub-favourites';
export const FAVOURITES_CAP = 12;
const ID = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

export function parseFavourites(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of raw) {
    if (typeof id !== 'string' || !ID.test(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= FAVOURITES_CAP) break;
  }
  return out;
}

export function toggleFavourite(list: string[], id: string): string[] {
  if (!ID.test(id)) return parseFavourites(list);
  return list.includes(id)
    ? list.filter((entry) => entry !== id)
    : parseFavourites([id, ...list]);
}

/** Pinned ids first (in pin order), the rest in their existing order.
 *  Stable: unpinned items never shuffle among themselves. */
export function pinnedFirst<T>(items: T[], favourites: string[], idOf: (item: T) => string): T[] {
  const rank = new Map(favourites.map((id, i) => [id, i]));
  return [...items].sort((a, b) => (rank.get(idOf(a)) ?? Number.MAX_SAFE_INTEGER) - (rank.get(idOf(b)) ?? Number.MAX_SAFE_INTEGER));
}
