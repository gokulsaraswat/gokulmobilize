import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('phone floating pills stack above the bottom nav, never over it', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /\.install-wrap, \.update-wrap \{ bottom: calc\(5\.25rem/);
  assert.match(base, /body\.install-shown \.back-top/);
  assert.match(base, /scroll-padding-top/);
  const account = read('../components/auth/account.css');
  assert.match(account, /@media \(max-width: 40rem\)[\s\S]*\.account-notice/);
});

test('search input shrinks beside voice instead of overflowing the phone', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /\.search input \{[^}]*flex: 0 1 16rem;[^}]*min-width: 0;/);
  assert.match(grid, /\.recents-row \{[^}]*flex: 1; min-width: 0;/);
  assert.match(grid, /\.favourites-row \{[^}]*flex: 1; min-width: 0;/);
});

test('Saved bottom-nav tap answers when nothing is saved', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /bottom-nav-saved/);
  assert.match(base, /Nothing saved yet/);
});
