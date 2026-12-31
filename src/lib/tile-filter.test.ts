import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesTileFilter } from './tile-filter.ts';
import { parsePrefs } from './prefs.ts';

test('tile filter chips: all/pinned/recent', () => {
  assert.equal(matchesTileFilter('all', 'gspace', [], []), true);
  assert.equal(matchesTileFilter('pinned', 'gspace', ['gspace'], []), true);
  assert.equal(matchesTileFilter('pinned', 'gspace', [], ['gspace']), false);
  assert.equal(matchesTileFilter('recent', 'gspace', [], ['gspace']), true);
  assert.equal(matchesTileFilter('recent', 'gspace', ['gspace'], []), false);
  assert.equal(parsePrefs({}).hideBottomNav, 'false');
  assert.equal(parsePrefs({ hideBottomNav: 'true', hideTileFilters: 'yes' }).hideTileFilters, 'false');
});
