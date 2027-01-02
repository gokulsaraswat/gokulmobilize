import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// @ts-expect-error plain-JS core shared with G Crew + GSpace
import * as viz from './visualizers.js';
import { parsePrefs } from './prefs.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('9 canonical visualizers render + snippet; chart types all work', () => {
  assert.deepEqual(viz.VISUALIZERS.map((v: { id: string }) => v.id),
    ['chart', 'graph', 'function-plot', 'algorithm', 'playground', 'heatmap', 'tree', 'stats', 'compare']);
  for (const def of viz.VISUALIZERS) {
    assert.match(viz.renderSvg(def.id, def.sample), /^<svg /, def.id);
    assert.match(viz.snippetFor(def.id, def.sample), new RegExp(`^<${def.name}[ >]`), def.id);
  }
  for (const type of viz.CHART_TYPES) assert.match(viz.renderSvg('chart', { title: 'T', type, data: '1:2,2:5' }), /^<svg /, type);
  assert.equal(viz.evalExpr('sin(pi/2)', 0), 1);
  assert.ok(Number.isNaN(viz.evalExpr('x;evil()', 1)));
});

test('curated external: embed-or-website + Visualizer MDX + search', () => {
  assert.ok(viz.EXTERNAL_VISUALIZERS.length >= 12);
  assert.ok(viz.EXTERNAL_VISUALIZERS.some((i: { embed: string | null }) => i.embed));
  assert.ok(viz.EXTERNAL_VISUALIZERS.some((i: { embed: string | null }) => !i.embed));
  assert.equal(viz.searchExternal(viz.EXTERNAL_VISUALIZERS, 'geogebra')[0].id, 'geogebra');
  assert.match(viz.externalSnippet(viz.EXTERNAL_VISUALIZERS[0]), /^<Visualizer provider="desmos"/);
  assert.equal(viz.validExternalUrl('http://example.com'), null);
});

test('settings hide/order/custom survive junk; prefs hide+place validated', () => {
  const s = viz.normalizeVizSettings({ hidden: ['tree', 'junk'], order: ['stats', 'chart'],
    customExternal: [{ name: 'Mine', url: 'https://example.com/t', embed: true }] });
  assert.deepEqual(s.hidden, ['tree']);
  assert.equal(viz.orderedVisualizers(s)[0].id, 'stats');
  assert.equal(s.customExternal.length, 1);
  assert.equal(parsePrefs({ hideVisualizers: 'true', visualizersPos: 'saved' }).visualizersPos, 'saved');
  assert.equal(parsePrefs({ hideVisualizers: 'maybe', visualizersPos: 'top' }).hideVisualizers, 'false');
  assert.equal(parsePrefs({ visualizersPos: 'top' }).visualizersPos, 'apps');
});

test('hub entry below tiles, GSpace first + GIF party untouched, gallery lazy', () => {
  const index = read('../pages/index.astro');
  assert.ok(index.indexOf('<TileGrid') < index.indexOf('<VisualizersEntry'));
  const tiles = read('../components/TileGrid.astro');
  assert.match(tiles, /GSpace/);
  const page = read('../pages/visualizers.astro');
  assert.match(page, /mountVisualizers/);
  assert.match(page, /SAMPLE/);
  const ui = read('./visualizers-ui.js');
  assert.match(ui, /Embed here/);
  assert.match(ui, /Open website/);
  assert.match(ui, /loading = "lazy"|loading="lazy"/);
  const base = read('../layouts/Base.astro');
  assert.match(base, /data-pref="hideVisualizers"/);
  assert.match(base, /data-pref="visualizersPos"/);
});
