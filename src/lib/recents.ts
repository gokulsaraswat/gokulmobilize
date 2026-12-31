/** Recently opened apps (this device only), stored as app ids — never URLs,
 *  so a stale/edited entry can only point at a tile the live config offers. */
export const RECENTS_KEY = 'hub-recents';
export const RECENTS_CAP = 8;
export interface RecentEntry { id: string; at: number }
const ID = /^[a-z0-9][a-z0-9_-]{0,63}$/i;
export function parseRecents(raw: unknown): RecentEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(); const out: RecentEntry[] = [];
  for (const e of raw) {
    if (!e || typeof e !== 'object') continue;
    const { id, at } = e as Partial<RecentEntry>;
    if (typeof id !== 'string' || !ID.test(id) || seen.has(id)) continue;
    if (typeof at !== 'number' || !Number.isFinite(at) || at <= 0) continue;
    seen.add(id); out.push({ id, at });
    if (out.length >= RECENTS_CAP) break;
  }
  return out.sort((a, b) => b.at - a.at);
}
export function recordRecent(list: RecentEntry[], id: string, at: number): RecentEntry[] {
  if (!ID.test(id)) return list;
  return parseRecents([{ id, at }, ...list.filter((e) => e.id !== id)]);
}
