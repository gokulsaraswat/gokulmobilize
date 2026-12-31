export type TileFilter = 'all' | 'pinned' | 'recent';

/** One-line filter chips: does this tile stay visible under the chip? */
export function matchesTileFilter(
  filter: TileFilter,
  id: string,
  pinned: readonly string[],
  recentIds: readonly string[],
): boolean {
  if (filter === 'pinned') return pinned.includes(id);
  if (filter === 'recent') return recentIds.includes(id);
  return true;
}
