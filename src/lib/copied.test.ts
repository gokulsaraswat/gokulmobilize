import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCopied, recordCopied, filterCopied, copiedLink, COPIED_MAX } from './copied.ts';
import { parsePrefs, DEFAULT_PREFS } from './prefs.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('copied items: newest first, dedupe, cap, junk dropped, only http(s) opens', () => {
  let items = recordCopied([], 'All app links', 'GSpace — https://g-space-mauve.vercel.app/', 1);
  items = recordCopied(items, 'This page link', 'https://example.com/', 2);
  items = recordCopied(items, 'All app links', 'GSpace — https://g-space-mauve.vercel.app/', 3);
  assert.equal(items.length, 2);
  assert.equal(items[0].label, 'All app links');
  assert.deepEqual(parseCopied('junk'), []);
  for (let i = 0; i < 20; i++) items = recordCopied(items, `n${i}`, `t${i}`, i);
  assert.equal(items.length, COPIED_MAX);
  assert.equal(filterCopied(items, 'N19').length, 1);
  assert.equal(copiedLink('https://example.com/a'), 'https://example.com/a');
  assert.equal(copiedLink('javascript:alert(1)'), null);
});

test('language: English primary default, Auto kept, junk falls back to English', () => {
  assert.equal(DEFAULT_PREFS.language, 'en');
  assert.equal(parsePrefs({}).language, 'en');
  assert.equal(parsePrefs({ language: 'auto' }).language, 'auto');
  assert.equal(parsePrefs({ language: 'hi' }).language, 'hi');
  assert.equal(parsePrefs({ language: '../../x' }).language, 'en');
});

test('search: icon only no square bg, Spotlight pill, copy actions + copied in search', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /data-spotlight-search/);
  assert.match(grid, /\.search-toggle \{[^}]*background: transparent;/);
  assert.match(grid, /@keyframes spotlight-in/);
  assert.match(grid, /backdrop-filter: blur\(20px\)/);
  for (const label of ['Copy all links', 'Copy page link', 'Paste from clipboard', 'Nothing copied yet'])
    assert.ok(grid.includes(label), label);
  assert.match(grid, /recordCopied/);
});

test('language dropdown in hub bar + flowing bottom-nav indicator', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /class="lang-menu"/);
  assert.match(base, /id="language-select-bar" aria-label="Language"><option value="en">English<\/option>/);
  assert.match(base, /class="lang-name"/);
  assert.match(base, /nav-flow-indicator/);
  assert.match(base, /@keyframes nav-flow/);
  assert.match(base, /moveIndicator/);
});
