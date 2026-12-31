import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAVOURITES_CAP, parseFavourites, pinnedFirst, toggleFavourite } from './favourites.ts';

test('favourites: junk, dupes and bad ids dropped, cap enforced', () => {
  assert.deepEqual(parseFavourites(null), []);
  assert.deepEqual(parseFavourites('x'), []);
  assert.deepEqual(parseFavourites(['gym', 'gym', 'bad id!', '', 7, 'g-space_1']), ['gym', 'g-space_1']);
  const many = Array.from({ length: 30 }, (_, i) => `app-${i}`);
  assert.equal(parseFavourites(many).length, FAVOURITES_CAP);
});

test('toggle pins newest first and unpins cleanly', () => {
  assert.deepEqual(toggleFavourite(['a'], 'b'), ['b', 'a']);
  assert.deepEqual(toggleFavourite(['b', 'a'], 'b'), ['a']);
  assert.deepEqual(toggleFavourite(['a'], 'bad id'), ['a']);
});

test('pinnedFirst is stable for the unpinned tail', () => {
  const items = ['a', 'b', 'c', 'd'];
  assert.deepEqual(pinnedFirst(items, ['c', 'a'], (x) => x), ['c', 'a', 'b', 'd']);
  assert.deepEqual(pinnedFirst(items, [], (x) => x), items);
  assert.deepEqual(pinnedFirst(items, ['missing'], (x) => x), items);
});
