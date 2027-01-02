import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesSearch, normalizeSearch, tileSearchText } from './search.ts';

test('tile search matches name/description, accent- and case-insensitively', () => {
  assert.equal(tileSearchText('InkForge (Markdown Studio)', 'Write and preview Markdown'), 'inkforge markdown studio write and preview markdown');
  assert.equal(normalizeSearch('  Gökul Éclair '), 'gokul eclair');
  assert.ok(tileSearchText('Portfolio', 'Projects, blog and courses').includes(normalizeSearch('BLOG')));
  assert.ok(!tileSearchText('Portfolio', 'Projects, blog and courses').includes(normalizeSearch('browser')));
});

test('ligatures and fullwidth forms fold to typed forms', () => {
  assert.equal(normalizeSearch('\uFB01le'), 'file');
  assert.equal(normalizeSearch('\uFF21\uFF50\uFF50\uFF53'), 'apps');
});

test('letters NFD cannot decompose still fold to typed forms', () => {
  assert.equal(normalizeSearch('Straße'), 'strasse');
  assert.equal(normalizeSearch('Søren Æsop'), 'soren aesop');
  assert.ok(tileSearchText('Łódź Guide', '').includes(normalizeSearch('lodz')));
});

test('whitespace runs collapse and final sigma folds', () => {
  assert.equal(normalizeSearch('g \t  space'), 'g space');
  assert.equal(normalizeSearch('ΟΔΟΣ'), normalizeSearch('οδος'));
});

test('more non-decomposing letters fold to typed forms', () => {
  assert.equal(normalizeSearch('Ħello Ŋ Ŧ ſ'), 'hello n t s');
  assert.equal(normalizeSearch('ıƒĸ'), 'ifk');
});

test('punctuation is a separator: hyphenated queries match spaced names', () => {
  assert.equal(normalizeSearch('g-space'), 'g space');
  assert.ok(tileSearchText('InkForge (Markdown Studio)', '').includes(normalizeSearch('markdown-studio')));
  assert.ok(tileSearchText('G-Space', '').includes(normalizeSearch('g space')));
});

test('smart search: token-AND, spaceless and subsequence typing', () => {
  const gspace = tileSearchText('GSpace', 'Notes and clipboard');
  assert.ok(matchesSearch(gspace, 'gspc'));
  assert.ok(matchesSearch(gspace, 'g space'));
  assert.ok(matchesSearch(tileSearchText('InkForge (Markdown Studio)', ''), 'inkfrg'));
  assert.ok(!matchesSearch(gspace, 'zzzz'));
  assert.ok(matchesSearch(gspace, ''));
});
