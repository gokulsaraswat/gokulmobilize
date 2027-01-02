import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyError, retryCooldownMs, probeProvesBack, honestCopy, safeDiagnostics, embeddableUrl, EXCLUDED } from './error-state.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('offline honesty: cached list ≠ live apps, no fake back', () => {
  assert.equal(classifyError(false), 'offline');
  assert.equal(classifyError(true), 'error');
  assert.match(honestCopy('offline').body, /cached app list still opens, but live apps cannot load/);
  assert.match(honestCopy('offline').works, /no fake/);
  assert.deepEqual([0, 1, 2, 3, 9].map(retryCooldownMs), [0, 2000, 5000, 10000, 15000]);
  assert.equal(probeProvesBack(200), true);
  assert.equal(probeProvesBack(503), false);
  assert.equal(probeProvesBack(null), false);
  assert.doesNotMatch(safeDiagnostics('offline', 2, false), /http/);
  assert.ok(EXCLUDED.includes('navigate-fallback-masks-404'));
});

test('crazy party on 404 + offline page, calm/reduce/contrast still it', () => {
  const party = read('../components/ErrorParty.astro');
  for (const k of ['orbs', 'chips', 'code-bounce', 'data-probe-retry', 'data-info-toggle', "method: 'HEAD'", 'no fake', "data-error-style='calm'", 'forced-colors']) assert.ok(party.includes(k), k);
  assert.ok(party.indexOf('GSpace') < party.indexOf('Portfolio'), 'GSpace first');
  assert.match(read('../pages/404.astro'), /ErrorParty kind="not-found" code="404"/);
  assert.match(read('../pages/offline.astro'), /ErrorParty kind="offline"/);
  // No navigateFallback masking the styled 404 (excluded, labelled).
  assert.doesNotMatch(read('../../scripts/build-sw.mjs'), /^\s*navigateFallback:/m);
});

test('global offline banner, real events only, links to offline page', () => {
  const base = read('../layouts/Base.astro');
  assert.match(base, /conn-banner/);
  assert.match(base, /Offline — cached list only, live apps paused/);
  assert.match(base, /addEventListener\('online', showBack\)/);
});

test('eye embed preview: lazy iframe, widths, honest fallback', () => {
  assert.equal(embeddableUrl('https://g-space-mauve.vercel.app/'), 'https://g-space-mauve.vercel.app/');
  assert.equal(embeddableUrl('http://example.com/'), null);
  assert.equal(embeddableUrl('javascript:alert(1)'), null);
  assert.equal(embeddableUrl('https://user:pass@example.com/'), null);
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /class="eye"/);
  assert.match(grid, /createElement\('iframe'\)/);
  assert.match(grid, /frame\.loading = 'lazy'/);
  assert.match(grid, /embedding blocked/);
  assert.match(grid, /data-w="tablet"/);
  assert.match(read('./render-tiles.ts'), /Preview \$\{app\.name\} \(eye\)/);
});
