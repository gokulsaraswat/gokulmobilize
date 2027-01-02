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


test("canonical MDX snippet parity (platform registry) + legacy aliases accepted, never emitted", () => {
  const byId = Object.fromEntries(viz.VISUALIZERS.map((d) => [d.id, viz.snippetFor(d.id, d.sample)]));
  assert.match(byId.chart, /^<Chart type="bar" title="[^"]+" data="[^"]+" unit="points" \/>$/);
  assert.match(byId.graph, /^<Graph title="[^"]+" nodes="[^"]+" edges="Web-API,[^"]+" \/>$/);
  assert.match(byId["function-plot"], /^<FunctionPlot title="[^"]+" expr="sin\(x\)" xmin="-6\.28" xmax="6\.28" \/>$/);
  assert.equal(byId.algorithm, '<Algorithm title="Bubble sort" type="bubble" data="5,2,8,1,9,3" />');
  assert.match(byId.playground, /^<Playground title="[^"]+" lang="js">\n[\s\S]+\n<\/Playground>$/);
  assert.match(byId.heatmap, /^<Heatmap title="[^"]+" data="Mon:3,Tue:5[^"]*" unit="commits" \/>$/);
  assert.match(byId.tree, /^<Tree title="Platform">\nGokul\n {2}Portfolio\n {4}Blog[\s\S]*\n<\/Tree>$/);
  assert.match(byId.stats, /^<Stats title="[^"]+" data="[^"]+" \/>$/);
  assert.equal(byId.compare, '<Compare title="Before vs after" before="https://example.com/before.png" after="https://example.com/after.png" beforeLabel="Before" afterLabel="After" />');
  assert.match(viz.externalSnippet(viz.EXTERNAL_VISUALIZERS[0]), /^<Visualizer provider="desmos" url="https:\/\/[^"]+" title="[^"]+" \/>$/);
  for (const s of Object.values(byId)) assert.ok(!/algorithm=|values=|left=|right=|->/.test(s), s);
  // Canonical algorithm types incl. search target; legacy *-sort/values still parse.
  assert.deepEqual(viz.ALGORITHMS, ["bubble", "selection", "insertion", "quick", "binary-search", "linear-search"]);
  assert.equal(viz.snippetFor("algorithm", { title: "T", type: "binary-search", data: "5,2,9,1", target: "9" }),
    '<Algorithm title="T" type="binary-search" data="5,2,9,1" target="9" />');
  assert.equal(viz.snippetFor("algorithm", { title: "T", algorithm: "bubble-sort", values: "5,2,9,1" }),
    '<Algorithm title="T" type="bubble" data="5,2,9,1" />');
  for (const t of ["bubble", "selection", "insertion", "quick", "bubble-sort"])
    assert.deepEqual(viz.sortSteps([5, 2, 8, 1], t).at(-1).arr, [1, 2, 5, 8], t);
  assert.deepEqual(viz.sortSteps([5, 2, 9, 1], "binary-search", 9).at(-1), { arr: [1, 2, 5, 9], hi: [3] });
  assert.deepEqual(viz.sortSteps([5, 2, 9, 1], "linear-search", 9).at(-1).hi, [2]);
  // Tree: canonical indented children; legacy Parent:Child|… converts + renders.
  assert.deepEqual(viz.parseTree("Root\n  A\n  B\n    Leaf").roots, ["Root"]);
  assert.equal(viz.snippetFor("tree", { title: "T", data: "A:B|C;B:D" }), "<Tree title=\"T\">\nA\n  B\n    D\n  C\n</Tree>");
  assert.match(viz.renderSvg("tree", { title: "T", children: "Root\n  A" }), /^<svg /);
  // Compare/Heatmap/Graph legacy input renders + emits canonical only.
  assert.match(viz.snippetFor("compare", { title: "T", left: "Old", right: "New", data: "Speed:40:85" }),
    /before="https:\/\//);
  assert.ok(viz.renderSvg("compare", { title: "T", left: "Old", right: "New", data: "Speed:40:85" }).includes("Speed"));
  assert.equal(viz.snippetFor("heatmap", { title: "T", data: "Mon:1,3;Tue:2,4" }),
    '<Heatmap title="T" data="Mon1:1,Mon2:3,Tue1:2,Tue2:4" />');
  // Stored slice-D overrides migrate to canonical keys on read.
  const s = viz.normalizeVizSettings({ overrides: {
    algorithm: { algorithm: "quick", values: "3,1" }, tree: { data: "A:B|C" },
    compare: { left: "Old", data: "Speed:40:85" } } });
  const av = viz.valuesFor(viz.VISUALIZERS.find((d) => d.id === "algorithm"), s);
  assert.equal(av.type, "quick"); assert.equal(av.data, "3,1"); assert.ok(!("values" in av));
  assert.equal(viz.valuesFor(viz.VISUALIZERS.find((d) => d.id === "tree"), s).children, "A\n  B\n  C");
  const cv = viz.valuesFor(viz.VISUALIZERS.find((d) => d.id === "compare"), s);
  assert.equal(cv.beforeLabel, "Old"); assert.ok(!("before" in cv));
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

test('regression: pie/donut single slice, legend cap, signed bars, final sort step', () => {
  assert.match(viz.renderSvg('chart', { title: 'T', type: 'pie', data: 'A:5' }), /<circle cx="110"/);
  assert.match(viz.renderSvg('chart', { title: 'T', type: 'donut', data: 'A:5' }), /stroke-width="28"/);
  const many = Array.from({ length: 12 }, (_, i) => `L${i}:1`).join(',');
  assert.match(viz.renderSvg('chart', { title: 'T', type: 'pie', data: many }), /\+5 more/);
  const neg = viz.renderSvg('chart', { title: 'T', type: 'bar', data: 'A:-50,B:50' });
  const rects = [...neg.matchAll(/<rect x="[\d.]+" y="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.ok(rects[0] > rects[1], 'negative bar hangs below zero, not drawn positive');
  const steps = viz.sortSteps([16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1], 'bubble');
  assert.deepEqual(steps.at(-1).arr, [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], 'final sorted step kept');
});

test('regression: strict external urls, stable custom ids, hyphen graph, junk query', () => {
  for (const bad of ['https://user:pass@example.com/x', 'https://foo.local/x', 'https://example..com/x',
    'https://192.168.1.1/x', 'https://0.0.0.0/x', 'https://169.254.1.1/x', 'https://a.b.localhost/x'])
    assert.equal(viz.validExternalUrl(bad), null, bad);
  assert.ok(viz.validExternalUrl('https://www.desmos.com/calculator'));
  const s = viz.normalizeVizSettings({ customExternal: [
    { name: 'One', url: 'https://one.example.com', embed: true },
    { name: 'Two', url: 'https://two.example.com' }], hiddenExternal: ['custom-1-two'] });
  assert.equal(s.customExternal[0].embed, 'https://one.example.com/', 'embed survives normalize');
  assert.deepEqual(s.hiddenExternal, [s.customExternal[1].id], 'legacy hidden id migrates');
  const s2 = viz.normalizeVizSettings(JSON.parse(JSON.stringify({ ...s, customExternal: s.customExternal.slice(1) })));
  assert.equal(s2.customExternal[0].id, s.customExternal[1].id, 'deleting earlier entry keeps id');
  assert.deepEqual(s2.hiddenExternal, [s.customExternal[1].id]);
  assert.equal(viz.parseGraph('API-Server,DB', 'API-Server-DB').links.length, 1);
  assert.equal(viz.matchesQuery('chart', '!!!'), false);
  const ui = read('./visualizers-ui.js');
  assert.match(ui, /Snapshot on tap/, 'playground runs snapshot on tap only');
  assert.match(ui, /addEventListener\("storage"/, 'cross-tab sync');
  assert.match(ui, /&quot;/, 'copy-embed title escaped');
  assert.match(ui, /--viz-bg:var\(--background/, 'donut/compare contrast on page bg');
});

test('regression: scatter sample labels, cleared data, cleared title', () => {
  const scatter = viz.renderSvg('chart', { title: 'Scores', type: 'scatter', data: 'Java:80,Spring:90,Kafka:65' });
  assert.ok(!scatter.includes('NaN'), 'text labels plot by index, never NaN cx');
  assert.equal((scatter.match(/<circle/g) || []).length, 3);
  assert.deepEqual(viz.parseNumbers(''), []);
  assert.deepEqual(viz.parseNumbers('5,,0x10,Infinity,3'), [5, 3]);
  assert.deepEqual(viz.parsePairs('A:,B:2'), [{ label: 'B', value: 2 }]);
  assert.deepEqual(viz.parseHeatmap('Mon:;Tue:3').map((r) => r.label), ['Tue']);
  assert.deepEqual(viz.parseCompare('Speed::3'), []);
  for (const id of viz.VISUALIZERS.map((d) => d.id)) {
    assert.ok(!/undefined|NaN/.test(viz.renderSvg(id, { title: '' })), `${id} cleared title`);
    assert.ok(!/undefined|NaN/.test(viz.renderSvg(id, null)), `${id} null values`);
    assert.ok(!/undefined/.test(viz.snippetFor(id, null)), `${id} null snippet`);
    assert.ok(!/undefined/.test(viz.dataSummary(id, null)), `${id} null summary`);
  }
  assert.match(viz.snippetFor('chart', { title: '', data: 'A:1' }), /title="Chart"/);
  const ui = read('./visualizers-ui.js');
  assert.match(ui, /viz-summary/, 'edit refreshes summary in place');
  assert.match(ui, /range\.max/, 'edit refreshes algorithm step range');
});

test('regression3: huge values, cleared target/range, dup custom/tree/graph, stale edit', () => {
  for (const type of viz.CHART_TYPES) {
    const svg = viz.renderSvg('chart', { title: 'T', type, data: '1e308:1e308,-1e308:-1e308,B:5' });
    assert.ok(!/NaN|Infinity/.test(svg), `${type} huge values stay finite`);
  }
  assert.ok(!/NaN/.test(viz.renderSvg('algorithm', { title: 'T', type: 'bubble', data: '1e308,-1e308,0' })));
  assert.deepEqual(viz.sortSteps([0, 5], 'linear-search', ''), [{ arr: [0, 5], hi: [] }], 'cleared target is not 0');
  assert.deepEqual(viz.sortSteps([0, 5], 'binary-search', 'abc'), [{ arr: [0, 5], hi: [] }]);
  assert.match(viz.snippetFor('function-plot', { title: 'T', expr: 'x', xmin: '', xmax: '' }), /xmin="-6\.28" xmax="6\.28"/);
  assert.equal(viz.evalExpr('-2^2', 0), -4);
  assert.equal(viz.evalExpr('2^-2', 0), 0.25);
  assert.equal(viz.evalExpr('x2', 3), 6);
  const dup = viz.normalizeVizSettings({ customExternal: [
    { name: 'A', url: 'https://a.example.com/' },
    { name: 'A', url: 'https://a.example.com/', embed: true }] });
  assert.equal(dup.customExternal.length, 1, 'same name+link added twice = one entry');
  assert.equal(dup.customExternal[0].embed, 'https://a.example.com/', 'embed wins on dedupe');
  assert.equal(viz.treeToLines('Root\n  A\n    Leaf\n  B\n    Leaf'), 'Root\n  A\n    Leaf\n  B\n    Leaf', 'duplicate labels keep both branches');
  assert.equal(viz.treeToLines('Root:A|B;A:Leaf;B:Leaf'), 'Root\n  A\n    Leaf\n  B\n    Leaf');
  assert.equal((viz.renderSvg('tree', { title: 'T', children: 'Root\n  A\n    Leaf\n  B\n    Leaf' }).match(/Leaf/g) || []).length, 2);
  assert.deepEqual(viz.parseGraph('A,B', 'A-B,B-A,A->B').links, [{ a: 'A', b: 'B', directed: true }], 'duplicate edges merge, directed wins');
  assert.equal(viz.dataSummary('compare', { title: 'T', data: 'Speed:10:20' }), 'Speed Left 10 vs Right 20');
  assert.match(viz.dataSummary('playground', { title: 'T', children: 'a\nb' }), /2 lines/);
  assert.ok(viz.renderSvg('playground', { title: 'T', children: 'hello()' }).includes('hello()'));
  assert.ok(!viz.snippetFor('playground', { title: 'T', code: '</Playground><b>x</b>' }).includes('\n</Playground><b>'), 'code cannot close the MDX block early');
  assert.equal(viz.matchesQuery('Desmos Graphing Calculator math', 'c++'), false);
  assert.equal(viz.matchesQuery('GSpace tools', 'g-space'), true);
  assert.equal(viz.valuesFor(viz.VISUALIZERS[0], { overrides: { chart: { type: 'bogus' } } }).type, 'bar');
  assert.equal(viz.valuesFor(viz.VISUALIZERS[3], { overrides: { algorithm: { algorithm: 'quick-sort' } } }).type, 'quick');
  assert.ok(!/NaN/.test(viz.renderSvg('function-plot', { title: 'T', expr: 'tan(x)', xmin: '-3', xmax: '3' })));
  const ui = read('./visualizers-ui.js');
  assert.match(ui, /let v = valuesFor/, 'edit updates values Copy/Run read (no stale copy)');
  assert.match(ui, /scope === "grid"/, 'card changes do not rebuild external embed/form');
  const grid = read('../components/TileGrid.astro');
  assert.match(grid, /tile !== active \|\| lingering/, 're-hover during linger re-arms party');
  assert.match(grid, /arm\(tile, 2500/); assert.match(grid, /arm\(tile, 2000/); // timings unchanged
});

test('parity regression: FunctionPlot % modulo, log=log10, ln=natural (InkForge/GSpace)', () => {
  assert.equal(viz.evalExpr('log(1000)', 0), 3);
  assert.equal(viz.evalExpr('ln(e)', 0), 1);
  assert.equal(viz.evalExpr('x%3', 7), 1);
  assert.equal(viz.evalExpr('2+7%3', 0), 3);
  assert.equal(viz.evalExpr('10%4*2', 0), 4);
  assert.ok(Number.isNaN(viz.evalExpr('x%0', 1)));
  assert.match(viz.renderSvg('function-plot', { title: 't', expr: 'x%2', xmin: '-5', xmax: '5' }), /polyline|path/);
});

test('parity regression2: FunctionPlot sinh/cosh/tanh/min/max/pow/** (InkForge/GSpace/Portfolio)', () => {
  assert.equal(viz.evalExpr('sinh(0)', 0), 0);
  assert.equal(viz.evalExpr('cosh(0)', 0), 1);
  assert.equal(viz.evalExpr('tanh(0)', 0), 0);
  assert.equal(viz.evalExpr('min(x,2)', 3), 2);
  assert.equal(viz.evalExpr('max(x,0)', -3), 0);
  assert.equal(viz.evalExpr('pow(x,2)', 3), 9);
  assert.equal(viz.evalExpr('pow(2,-2)', 0), 0.25);
  assert.equal(viz.evalExpr('x**2', 3), 9);
  assert.equal(viz.evalExpr('-x**2', 3), -9);
  assert.equal(viz.evalExpr('5.+x', 3), 8);
  assert.equal(viz.evalExpr('min(max(x,0),2)', 5), 2);
  for (const bad of ['min(x)', 'sin(x,2)', 'pow(x)', 'pow(x,2,3)', 'x,2', 'min(x,)', 'max(,x)'])
    assert.ok(Number.isNaN(viz.evalExpr(bad, 1)), `${bad} strict arity`);
  assert.match(viz.renderSvg('function-plot', { title: 't', expr: 'tanh(x)+min(x,1)', xmin: '-5', xmax: '5' }), /polyline|path/);
});
