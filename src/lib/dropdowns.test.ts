import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('dropdowns: single-line de-boxy native select, chevron, truncates, RTL + forced-colors safe', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /Dropdowns \(single-line, de-boxy\)/);
  assert.match(base, /select \{ appearance: none;[^}]*white-space: nowrap; text-overflow: ellipsis;/s);
  assert.match(base, /background-image: url\("data:image\/svg\+xml/);
  assert.match(base, /\[dir='rtl'\] select \{ background-position: left/);
  assert.match(base, /forced-colors: active\) \{ select \{ appearance: auto;/);
  // Sheet language dropdown: pill class (no inline box), chevron room, one line with its label
  assert.match(base, /class="sheet-lang-select" aria-labelledby="pref-language"/);
  assert.match(base, /\.sheet-lang-select \{[^}]*border: 0; border-radius: 999px;[^}]*padding-inline: 1rem 2\.25rem;/s);
  assert.match(base, /\.sheet-row:has\(> \.sheet-lang-select\) \{ flex-wrap: nowrap; \}/);
  // Bar language pill: chevron affordance, never wraps
  assert.match(base, /class="lang-chevron"/);
  assert.match(base, /\.lang-menu \{[^}]*white-space: nowrap; \}/s);
});

test('dropdowns: account panel rows single-line de-boxy, sign-in chevron', () => {
  const css = read('../components/auth/account.css');
  assert.match(css, /\.account-provider \{[^}]*white-space: nowrap; overflow: hidden;[^}]*background: transparent;/s);
  assert.match(css, /\.account-provider:hover \{ background: var\(--accent\);/);
  assert.match(css, /\.account-item \{[^}]*border-radius: 999px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;/s);
  assert.match(css, /\.account-who strong,[^}]*white-space: nowrap;/s);
  const menu = read('../components/auth/AccountMenu.tsx');
  assert.match(menu, /account-chevron/);
  assert.match(menu, /<strong title=\{name\}>/);
  assert.match(menu, /<small title=\{email\}>/);
});
