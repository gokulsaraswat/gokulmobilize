import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  applyAction, isSafeCustomMediaSrc, normaliseChoice, parseChoices,
  replacementProblem, tileSample,
} from './sample-media.ts';
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const gifData = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

test('sample-media: every tile has a local animated-SVG+poster, GSpace first in mock', () => {
  for (const id of ['gspace', 'portfolio', 'admin', 'studio', 'gym', 'converter', 'hub', 'error']) {
    const sample = tileSample(id);
    assert.equal(sample.animated, `sample-media/${id}.svg`);
    assert.equal(sample.poster, `sample-media/${id}-poster.svg`);
    for (const asset of [sample.animated, sample.poster]) {
      assert.ok(existsSync(new URL(`../../public/${asset}`, import.meta.url)), asset);
      const svg = readFileSync(new URL(`../../public/${asset}`, import.meta.url), 'utf8');
      assert.match(svg, /^<svg /, asset); // text asset: UTF-8 push safe
      assert.match(svg, /Sample — replace me/, asset);
    }
    const animated = readFileSync(new URL(`../../public/${sample.animated}`, import.meta.url), 'utf8');
    assert.match(animated, /@keyframes/, `${id} really animated`);
    assert.match(animated, /@media \(prefers-reduced-motion: reduce\)/, `${id} reduced motion inside SVG`);
    assert.doesNotMatch(readFileSync(new URL(`../../public/${sample.poster}`, import.meta.url), 'utf8'), /@keyframes/, `${id} poster still`);
  }
  assert.equal(tileSample('unknown-app').animated, 'sample-media/hub.svg');
  const mock = JSON.parse(read('../../public/config.mock.json'));
  assert.equal(mock.apps[0].id, 'gspace', 'GSpace first (Ft)');
});

test('sample-media: replace/hide/unhide/delete/restore + safety', () => {
  let c = applyAction({ mode: 'sample' }, 'replace', gifData);
  assert.deepEqual([c.mode, c.kind], ['custom', 'gif']);
  c = applyAction(c, 'hide');
  assert.deepEqual([c.mode, c.src], ['hidden', gifData]);
  assert.equal(applyAction(c, 'unhide').mode, 'custom');
  assert.deepEqual(applyAction(c, 'delete'), { mode: 'deleted' });
  assert.deepEqual(applyAction({ mode: 'deleted' }, 'restore-sample'), { mode: 'sample' });
  assert.ok(!isSafeCustomMediaSrc('javascript:alert(1)'));
  assert.ok(!isSafeCustomMediaSrc('data:text/html;base64,PHNjcmlwdD4='));
  assert.deepEqual(normaliseChoice({ mode: 'custom', src: 'javascript:x' }), { mode: 'sample' });
  assert.deepEqual(Object.keys(parseChoices(JSON.stringify({
    gspace: { mode: 'hidden' }, studio: { mode: 'custom', src: 'javascript:x' },
  }))), ['gspace']);
  assert.match(replacementProblem({ type: 'image/gif', size: 9_000_000 }) ?? '', /Too big/);
  assert.equal(replacementProblem({ type: 'video/webm', size: 1000 }), null);
});

test('sample-media: big tile media, Sample chip, animated SVG only on crazy hold/hover', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /class="tile-media" data-sample-media/);
  assert.match(grid, /<span class="sample-chip">Sample<\/span>/);
  assert.match(grid, /width="480" height="360" loading="lazy" decoding="async"/);
  assert.match(grid, /aspect-ratio: 480 \/ 360/);
  assert.match(grid, /data-media-action="hide"/);
  assert.match(grid, /data-media-action="delete"/);
  assert.match(grid, /media-replace-input/);
  // Ft timings kept exactly: touch hold 2.5s, mouse hover 2s, scroll cancels.
  assert.match(grid, /arm\(tile, 2500, e\.clientX, e\.clientY, true\)/);
  assert.match(grid, /arm\(tile, 2000, e\.clientX, e\.clientY, false\)/);
  assert.match(grid, /window\.addEventListener\('scroll', \(\) => \{ if \(active\) stop\(\); \}/);
  assert.match(grid, /setTileAnimated\(tile, true\)/);
  assert.match(grid, /prefers-reduced-motion: reduce/);
  const render = read('./render-tiles.ts');
  assert.match(render, /mediaImg\.src = sample\.poster/);
  assert.match(render, /temporary sample media/);
  const error = read('../components/ErrorParty.astro');
  assert.match(error, /data-sample-media="error"/);
  assert.match(error, /Sample — replace me/);
  assert.match(read('../../scripts/build-sw.mjs'), /css,svg,png,ico/, 'SW precache covers sample SVGs');
  assert.doesNotMatch(grid + error, /sample-media\/[a-z-]+\.(gif|png)/, 'no binary sample assets');
});

test('regression2: party gate honours OS reduced-motion/save-data, save failure honest, host labels strict', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /prefers-reduced-motion: reduce\)'\)\.matches \|\|\s+\(navigator/);
  assert.match(grid, /saveData === true\) return;/);
  assert.doesNotMatch(grid, /Shown here, but this browser refused/);
  assert.match(grid, /nothing changed/);
  assert.equal(isSafeCustomMediaSrc('https://.example.com/x.gif'), false);
  assert.equal(isSafeCustomMediaSrc('https://example..com/x.gif'), false);
  assert.equal(isSafeCustomMediaSrc('https://cdn.example.com/x.gif'), true);
});

test('regression3: custom GIF waits for hold/hover party, kind spoof cannot bypass', () => {
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /choice\.kind === 'gif' \? \(img\.dataset\.poster/);
  assert.match(grid, /img\.dataset\.custom === 'gif'/);
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/);
  assert.equal(normaliseChoice({ mode: 'custom', src: gifData, kind: 'image' }).kind, 'gif');
  assert.equal(normaliseChoice({ mode: 'custom', src: 'https://cdn.example.com/x.mp4', kind: 'image' }).kind, 'video');
});

test('parity regression: reverse kind-spoof + private/loopback hosts rejected (platform regression7)', () => {
  assert.equal(normaliseChoice({ mode: 'custom', src: 'https://cdn.example.com/x.png', kind: 'gif' }).kind, 'image');
  assert.equal(normaliseChoice({ mode: 'custom', src: 'data:image/png;base64,iVBORw0KGgo=', kind: 'video' }).kind, 'image');
  assert.equal(normaliseChoice({ mode: 'custom', src: 'https://cdn.example.com/media', kind: 'gif' }).kind, 'gif');
  assert.equal(normaliseChoice({ mode: 'custom', src: gifData, kind: 'image' }).kind, 'gif');
  for (const src of ['https://127.0.0.1/x.gif', 'https://10.0.0.5/x.gif', 'https://192.168.1.2/x.gif',
    'https://172.16.0.1/x.gif', 'https://[::1]/x.gif', 'https://nas.local/x.gif',
    'https://foo.localhost/x.gif', 'https://cdn.example.com:0/x.gif', 'https://2130706433/x.gif']) {
    assert.equal(isSafeCustomMediaSrc(src), false, src);
  }
  assert.equal(isSafeCustomMediaSrc('https://cdn.example.com/x.gif'), true);
  assert.equal(isSafeCustomMediaSrc('data:image/gif;base64,R0lGODlhAQABAAAAACw'), false, 'non-canonical base64');
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/); // timings unchanged
});
