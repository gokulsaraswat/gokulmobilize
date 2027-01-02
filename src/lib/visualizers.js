/** Visualizers (Ft slice D): canonical MDX components + curated external
 * visualizers. Pure, dependency-free, offline: inline SVG string previews,
 * safe expression parser (no eval), snippet builders, settings normalising.
 * Sample data is labelled SAMPLE in every UI. External embeds load only on
 * an explicit click; sites that block framing keep an "Open website" path. */

export const CHART_TYPES = ["bar", "line", "area", "pie", "donut", "scatter"];
export const ALGORITHMS = ["bubble-sort", "selection-sort", "insertion-sort"];
export const VIZ_CATEGORIES = ["all", "charts", "graph", "math", "code", "data", "external"];

export const VISUALIZERS = [
  { id: "chart", name: "Chart", category: "charts", blurb: "Bar, line, area, pie, donut or scatter from Label:value data.",
    sample: { title: "Scores", type: "bar", data: "Java:80,Spring:90,Kafka:65,Redis:72" },
    fields: [["title", "Title"], ["data", "Data (Label:value, …)"]] },
  { id: "graph", name: "Graph", category: "graph", blurb: "Nodes and edges; A->B draws an arrow.",
    sample: { title: "Services", nodes: "Web,API,DB,Cache,Queue", edges: "Web->API,API->DB,API->Cache,API->Queue" },
    fields: [["title", "Title"], ["nodes", "Nodes (comma list)"], ["edges", "Edges (A-B or A->B, …)"]] },
  { id: "function-plot", name: "FunctionPlot", category: "math", blurb: "Plot f(x): sin, cos, tan, sqrt, abs, exp, log, ^, pi, e.",
    sample: { title: "sin(x)", expr: "sin(x)", xmin: "-6.28", xmax: "6.28" },
    fields: [["title", "Title"], ["expr", "f(x) expression"], ["xmin", "x min"], ["xmax", "x max"]] },
  { id: "algorithm", name: "Algorithm", category: "code", blurb: "Step through a sorting algorithm, bar by bar.",
    sample: { title: "Bubble sort", algorithm: "bubble-sort", values: "5,2,8,1,9,3" },
    fields: [["title", "Title"], ["values", "Values (comma list)"]] },
  { id: "playground", name: "Playground", category: "code", blurb: "Runnable snippet card; runs sandboxed on tap only.",
    sample: { title: "Hello JS", lang: "js", code: "const xs = [3, 1, 4];\nconsole.log(xs.sort().join(','));" },
    fields: [["title", "Title"], ["lang", "Language"], ["code", "Code"]] },
  { id: "heatmap", name: "Heatmap", category: "data", blurb: "Rows of intensity cells: Row:1,2,3;Next:…",
    sample: { title: "Study heat", data: "Mon:1,3,2,4;Tue:2,4,3,5;Wed:0,2,5,3" },
    fields: [["title", "Title"], ["data", "Data (Row:1,2,3;…)"]] },
  { id: "tree", name: "Tree", category: "graph", blurb: "Parent:Child|Child;Child:Leaf hierarchy.",
    sample: { title: "Platform", data: "Gokul:Portfolio|GSpace|InkForge;Portfolio:Blog|Courses" },
    fields: [["title", "Title"], ["data", "Data (Parent:Child|Child;…)"]] },
  { id: "stats", name: "Stats", category: "data", blurb: "Big-number row from Label:value data.",
    sample: { title: "At a glance", data: "Apps:5,Projects:12,Stars:340", unit: "" },
    fields: [["title", "Title"], ["data", "Data (Label:value, …)"], ["unit", "Unit (optional)"]] },
  { id: "compare", name: "Compare", category: "charts", blurb: "Paired bars: Label:left:right per row.",
    sample: { title: "Before vs after", left: "Before", right: "After", data: "Speed:40:85,Cost:70:45,Errors:60:15" },
    fields: [["title", "Title"], ["left", "Left label"], ["right", "Right label"], ["data", "Data (Label:left:right, …)"]] },
];

/** Curated external visualizers. embed = known frame-friendly entry point,
 * loaded lazily on click; null = website opens instead (never a blank box
 * as the only path). List is editable/hideable per device in settings. */
export const EXTERNAL_VISUALIZERS = [
  { id: "desmos", name: "Desmos Graphing Calculator", category: "math", blurb: "Graph functions, sliders, tables.", url: "https://www.desmos.com/calculator", embed: "https://www.desmos.com/calculator" },
  { id: "geogebra", name: "GeoGebra Classic", category: "math", blurb: "Geometry, algebra, 3D, probability.", url: "https://www.geogebra.org/classic", embed: "https://www.geogebra.org/classic" },
  { id: "wolframalpha", name: "WolframAlpha", category: "math", blurb: "Step answers, plots, units.", url: "https://www.wolframalpha.com/", embed: null },
  { id: "visualgo", name: "VisuAlgo", category: "code", blurb: "Data structures + algorithms animated.", url: "https://visualgo.net/en", embed: "https://visualgo.net/en/sorting" },
  { id: "algorithm-visualizer", name: "Algorithm Visualizer", category: "code", blurb: "Watch code drive the picture.", url: "https://algorithm-visualizer.org/", embed: "https://algorithm-visualizer.org/" },
  { id: "codepen", name: "CodePen", category: "code", blurb: "Front-end playground pens.", url: "https://codepen.io/pen/", embed: null },
  { id: "jsfiddle", name: "JSFiddle", category: "code", blurb: "Quick JS/CSS/HTML fiddles.", url: "https://jsfiddle.net/", embed: null },
  { id: "stackblitz", name: "StackBlitz", category: "code", blurb: "Full dev environment in browser.", url: "https://stackblitz.com/", embed: null },
  { id: "codesandbox", name: "CodeSandbox", category: "code", blurb: "Sandboxed web projects.", url: "https://codesandbox.io/", embed: null },
  { id: "observable", name: "Observable", category: "data", blurb: "Reactive data notebooks + D3.", url: "https://observablehq.com/", embed: null },
  { id: "datawrapper", name: "Datawrapper", category: "data", blurb: "Charts, maps, tables for publishing.", url: "https://www.datawrapper.de/", embed: null },
  { id: "flourish", name: "Flourish", category: "data", blurb: "Animated charts + storytelling.", url: "https://flourish.studio/", embed: null },
  { id: "mermaid-live", name: "Mermaid Live Editor", category: "diagram", blurb: "Diagrams from text.", url: "https://mermaid.live/edit", embed: "https://mermaid.live/edit" },
  { id: "excalidraw", name: "Excalidraw", category: "diagram", blurb: "Hand-drawn whiteboard sketches.", url: "https://excalidraw.com/", embed: "https://excalidraw.com/" },
  { id: "tldraw", name: "tldraw", category: "diagram", blurb: "Infinite-canvas drawing.", url: "https://www.tldraw.com/", embed: null },
  { id: "phet", name: "PhET Simulations", category: "science", blurb: "Physics, chemistry, maths sims.", url: "https://phet.colorado.edu/en/simulations", embed: null },
];

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const attr = (s) => String(s ?? "").replace(/\s+/g, " ").trim().replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const num = (v, fallback = 0) => { const n = Number(v); return Number.isFinite(n) ? n : fallback; };
const clampList = (arr, max) => arr.slice(0, max);

export function parsePairs(data) {
  return clampList(String(data ?? "").split(",").map((part) => {
    const i = part.lastIndexOf(":");
    if (i < 0) return null;
    const label = part.slice(0, i).trim().slice(0, 40);
    const value = Number(part.slice(i + 1).trim());
    return label && Number.isFinite(value) ? { label, value } : null;
  }).filter(Boolean), 24);
}
export function parseNumbers(data) {
  return clampList(String(data ?? "").split(/[,\s]+/).map(Number).filter(Number.isFinite), 24);
}
export function parseGraph(nodes, edges) {
  const names = [...new Set(clampList(String(nodes ?? "").split(",").map((s) => s.trim().slice(0, 24)).filter(Boolean), 16))];
  const links = clampList(String(edges ?? "").split(",").map((part) => {
    const m = part.trim().match(/^(.+?)(->|-)(.+)$/);
    if (!m) return null;
    const a = m[1].trim(), b = m[3].trim();
    return names.includes(a) && names.includes(b) && a !== b ? { a, b, directed: m[2] === "->" } : null;
  }).filter(Boolean), 40);
  return { names, links };
}
export function parseHeatmap(data) {
  return clampList(String(data ?? "").split(";").map((row) => {
    const i = row.indexOf(":");
    if (i < 0) return null;
    const label = row.slice(0, i).trim().slice(0, 24);
    const cells = clampList(row.slice(i + 1).split(",").map(Number).filter(Number.isFinite), 16);
    return label && cells.length ? { label, cells } : null;
  }).filter(Boolean), 12);
}
export function parseTree(data) {
  const children = new Map();
  for (const part of String(data ?? "").split(";")) {
    const i = part.indexOf(":");
    if (i < 0) continue;
    const parent = part.slice(0, i).trim().slice(0, 32);
    const kids = clampList(part.slice(i + 1).split("|").map((s) => s.trim().slice(0, 32)).filter(Boolean), 10);
    if (parent && kids.length) children.set(parent, kids);
  }
  const childSet = new Set([...children.values()].flat());
  const roots = [...children.keys()].filter((k) => !childSet.has(k));
  return { children, roots: roots.length ? roots : [...children.keys()].slice(0, 1) };
}
export function parseCompare(data) {
  return clampList(String(data ?? "").split(",").map((part) => {
    const bits = part.split(":").map((s) => s.trim());
    if (bits.length !== 3 || !bits[0]) return null;
    const left = Number(bits[1]), right = Number(bits[2]);
    return Number.isFinite(left) && Number.isFinite(right) ? { label: bits[0].slice(0, 32), left, right } : null;
  }).filter(Boolean), 12);
}

/* Safe f(x): recursive descent, no eval, bounded length/depth. */
const FUNCS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, log: Math.log, ln: Math.log, floor: Math.floor, ceil: Math.ceil, round: Math.round };
export function evalExpr(expr, x) {
  const src = String(expr ?? "").slice(0, 120).toLowerCase().replace(/\s+/g, "");
  if (!src || /[^0-9xpiea-z+\-*/^().]/.test(src)) return NaN;
  let pos = 0;
  const peek = () => src[pos];
  function parseExpr(depth) {
    if (depth > 24) throw new Error("deep");
    let v = parseTerm(depth + 1);
    while (peek() === "+" || peek() === "-") { const op = src[pos++]; const r = parseTerm(depth + 1); v = op === "+" ? v + r : v - r; }
    return v;
  }
  function parseTerm(depth) {
    let v = parseFactor(depth + 1);
    for (;;) {
      if (peek() === "*" || peek() === "/") { const op = src[pos++]; const r = parseFactor(depth + 1); v = op === "*" ? v * r : v / r; }
      else if (peek() === "(" || peek() === "x" || /[a-z]/.test(peek() ?? "")) v *= parseFactor(depth + 1); // implicit multiply: 2x, 2sin(x)
      else return v;
    }
  }
  function parseFactor(depth) {
    let v = parseUnary(depth + 1);
    if (peek() === "^") { pos++; v = Math.pow(v, parseFactor(depth + 1)); }
    return v;
  }
  function parseUnary(depth) {
    if (peek() === "-") { pos++; return -parseUnary(depth + 1); }
    if (peek() === "+") { pos++; return parseUnary(depth + 1); }
    return parseAtom(depth + 1);
  }
  function parseAtom(depth) {
    if (depth > 24) throw new Error("deep");
    if (peek() === "(") { pos++; const v = parseExpr(depth + 1); if (peek() !== ")") throw new Error("paren"); pos++; return v; }
    const numMatch = src.slice(pos).match(/^\d*\.?\d+(e[+-]?\d+)?/);
    if (numMatch) { pos += numMatch[0].length; return Number(numMatch[0]); }
    const word = src.slice(pos).match(/^[a-z]+/);
    if (word) {
      pos += word[0].length;
      if (word[0] === "x") return x;
      if (word[0] === "pi") return Math.PI;
      if (word[0] === "e") return Math.E;
      const fn = FUNCS[word[0]];
      if (fn && peek() === "(") { pos++; const v = parseExpr(depth + 1); if (peek() !== ")") throw new Error("paren"); pos++; return fn(v); }
      throw new Error("word");
    }
    throw new Error("atom");
  }
  try {
    const v = parseExpr(0);
    return pos === src.length && Number.isFinite(v) ? v : NaN;
  } catch { return NaN; }
}

export function sortSteps(values, algorithm = "bubble-sort") {
  const a = [...values].slice(0, 16);
  const steps = [{ arr: [...a], hi: [] }];
  const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; steps.push({ arr: [...a], hi: [i, j] }); };
  if (algorithm === "selection-sort") {
    for (let i = 0; i < a.length; i++) { let m = i; for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; if (m !== i) swap(i, m); }
  } else if (algorithm === "insertion-sort") {
    for (let i = 1; i < a.length; i++) { let j = i; while (j > 0 && a[j] < a[j - 1]) { swap(j, j - 1); j--; } }
  } else {
    for (let end = a.length - 1; end > 0; end--) for (let i = 0; i < end; i++) if (a[i] > a[i + 1]) swap(i, i + 1);
  }
  return steps.slice(0, 120);
}

/* ---- MDX snippets (canonical props) ---- */
export function snippetFor(id, v = {}) {
  const t = attr(v.title);
  switch (id) {
    case "chart": return `<Chart type="${CHART_TYPES.includes(v.type) ? v.type : "bar"}" title="${t}" data="${attr(v.data)}" />`;
    case "graph": return `<Graph title="${t}" nodes="${attr(v.nodes)}" edges="${attr(v.edges)}" />`;
    case "function-plot": return `<FunctionPlot title="${t}" expr="${attr(v.expr)}" xmin="${attr(v.xmin)}" xmax="${attr(v.xmax)}" />`;
    case "algorithm": return `<Algorithm title="${t}" algorithm="${ALGORITHMS.includes(v.algorithm) ? v.algorithm : "bubble-sort"}" values="${attr(v.values)}" />`;
    case "playground": return `<Playground title="${t}" lang="${attr(v.lang || "js")}">\n${String(v.code ?? "").slice(0, 2000)}\n</Playground>`;
    case "heatmap": return `<Heatmap title="${t}" data="${attr(v.data)}" />`;
    case "tree": return `<Tree title="${t}" data="${attr(v.data)}" />`;
    case "stats": return `<Stats title="${t}" data="${attr(v.data)}"${v.unit ? ` unit="${attr(v.unit)}"` : ""} />`;
    case "compare": return `<Compare title="${t}" left="${attr(v.left)}" right="${attr(v.right)}" data="${attr(v.data)}" />`;
    default: return "";
  }
}
export function externalSnippet(item) {
  return `<Visualizer provider="${attr(item.id)}" title="${attr(item.name)}" url="${attr(item.url)}" />`;
}
export function validExternalUrl(url) {
  try {
    const u = new URL(String(url ?? "").trim());
    return u.protocol === "https:" && u.hostname.includes(".") && !/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname) ? u.href : null;
  } catch { return null; }
}

/* ---- settings: hidden cards, sample overrides, curated-list edits ---- */
const cleanText = (s, max = 400) => String(s ?? "").slice(0, max);
export function normalizeVizSettings(raw) {
  let s = raw;
  if (typeof s === "string") { try { s = JSON.parse(s); } catch { s = null; } }
  if (!s || typeof s !== "object" || Array.isArray(s)) s = {};
  const ids = new Set(VISUALIZERS.map((v) => v.id));
  const extIds = new Set(EXTERNAL_VISUALIZERS.map((v) => v.id));
  const overrides = {};
  if (s.overrides && typeof s.overrides === "object") {
    for (const [id, v] of Object.entries(s.overrides)) {
      if (!ids.has(id) || !v || typeof v !== "object") continue;
      const clean = {};
      for (const [k, val] of Object.entries(v)) if (typeof val === "string") clean[k] = cleanText(val, k === "code" ? 2000 : 400);
      if (Object.keys(clean).length) overrides[id] = clean;
    }
  }
  const customExternal = clampList((Array.isArray(s.customExternal) ? s.customExternal : []).map((item, i) => {
    if (!item || typeof item !== "object") return null;
    const url = validExternalUrl(item.url);
    const name = cleanText(item.name, 60).trim();
    if (!url || !name) return null;
    return { id: `custom-${i}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24)}`, name, category: "external", blurb: cleanText(item.blurb, 120) || "Your saved visualizer.", url, embed: item.embed === true ? url : null, custom: true };
  }).filter(Boolean), 24);
  return {
    hidden: [...new Set((Array.isArray(s.hidden) ? s.hidden : []).filter((id) => ids.has(id)))],
    hiddenExternal: [...new Set((Array.isArray(s.hiddenExternal) ? s.hiddenExternal : []).filter((id) => extIds.has(id) || String(id).startsWith("custom-")))],
    overrides,
    customExternal,
    order: [...new Set((Array.isArray(s.order) ? s.order : []).filter((id) => ids.has(id)))],
  };
}
export function orderedVisualizers(settings) {
  const rank = new Map((settings?.order ?? []).map((id, i) => [id, i]));
  return [...VISUALIZERS].sort((a, b) => (rank.get(a.id) ?? 99) - (rank.get(b.id) ?? 99));
}
export function valuesFor(def, settings) {
  return { ...def.sample, ...(settings?.overrides?.[def.id] ?? {}) };
}
export function allExternal(settings) {
  return [...EXTERNAL_VISUALIZERS, ...(settings?.customExternal ?? [])];
}
export function matchesQuery(haystack, query) {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return true;
  const h = String(haystack ?? "").toLowerCase();
  return q.split(/\s+/).every((word) => h.includes(word) || h.replace(/[^a-z0-9]/g, "").includes(word.replace(/[^a-z0-9]/g, "")));
}
export function filterVisualizers(query, category) {
  return VISUALIZERS.filter((v) => (category === "all" || v.category === category) && matchesQuery(`${v.name} ${v.blurb} ${v.category}`, query));
}
export function searchExternal(list, query, category = "all") {
  return list.filter((v) => (category === "all" || category === "external" || v.category === category) && matchesQuery(`${v.name} ${v.blurb} ${v.category}`, query));
}

/* ---- SVG previews (320x180, currentColor text, palette fills) ---- */
const PALETTE = ["#22c55e", "#38bdf8", "#f59e0b", "#a78bfa", "#fb7185", "#2dd4bf", "#facc15", "#818cf8"];
const W = 320, H = 180, PAD = 28;
const svgWrap = (label, body) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" style="width:100%;height:auto;display:block">${body}</svg>`;
const emptySvg = (label) => svgWrap(label, `<text x="160" y="94" text-anchor="middle" font-size="13" fill="currentColor" opacity=".65">Add data to preview</text>`);
const axis = `<line x1="${PAD}" y1="${H - PAD}" x2="${W - 10}" y2="${H - PAD}" stroke="currentColor" opacity=".35"/><line x1="${PAD}" y1="10" x2="${PAD}" y2="${H - PAD}" stroke="currentColor" opacity=".35"/>`;
const labelText = (x, y, text, anchor = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="10" fill="currentColor" opacity=".8">${esc(text)}</text>`;

function chartSvg(v) {
  const pairs = parsePairs(v.data);
  if (!pairs.length) return emptySvg(v.title || "Chart");
  const type = CHART_TYPES.includes(v.type) ? v.type : "bar";
  const max = Math.max(...pairs.map((p) => Math.abs(p.value)), 1);
  const iw = W - PAD - 14, ih = H - PAD - 16;
  if (type === "pie" || type === "donut") {
    const total = pairs.reduce((s, p) => s + Math.abs(p.value), 0) || 1;
    let angle = -Math.PI / 2, body = "";
    pairs.forEach((p, i) => {
      const sweep = (Math.abs(p.value) / total) * Math.PI * 2;
      const x1 = 110 + 62 * Math.cos(angle), y1 = 90 + 62 * Math.sin(angle);
      angle += sweep;
      const x2 = 110 + 62 * Math.cos(angle), y2 = 90 + 62 * Math.sin(angle);
      body += `<path d="M110 90 L${x1.toFixed(1)} ${y1.toFixed(1)} A62 62 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${PALETTE[i % 8]}" opacity=".88"/>`;
      body += `<rect x="196" y="${34 + i * 20}" width="10" height="10" rx="2" fill="${PALETTE[i % 8]}"/>` + labelText(212, 43 + i * 20, `${p.label} ${p.value}`, "start");
    });
    if (type === "donut") body += `<circle cx="110" cy="90" r="34" fill="var(--viz-bg,transparent)"/><circle cx="110" cy="90" r="34" fill="none" stroke="currentColor" opacity=".15"/>`;
    return svgWrap(`${v.title}: ${pairs.map((p) => `${p.label} ${p.value}`).join(", ")}`, body);
  }
  if (type === "scatter") {
    const xs = pairs.map((p) => num(p.label, NaN)).filter(Number.isFinite);
    const xMax = Math.max(...xs, 1), xMin = Math.min(...xs, 0);
    const body = axis + pairs.map((p, i) => {
      const cx = PAD + ((num(p.label) - xMin) / Math.max(xMax - xMin, 1)) * iw;
      const cy = H - PAD - (Math.abs(p.value) / max) * ih;
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${PALETTE[i % 8]}"><title>${esc(p.label)}: ${p.value}</title></circle>`;
    }).join("");
    return svgWrap(`${v.title} scatter`, body);
  }
  const step = iw / pairs.length;
  const pts = pairs.map((p, i) => [PAD + step * (i + 0.5), H - PAD - (Math.abs(p.value) / max) * ih]);
  let body = axis;
  if (type === "bar") {
    body += pairs.map((p, i) => `<rect x="${(PAD + step * i + 4).toFixed(1)}" y="${pts[i][1].toFixed(1)}" width="${Math.max(step - 8, 4).toFixed(1)}" height="${(H - PAD - pts[i][1]).toFixed(1)}" rx="3" fill="${PALETTE[i % 8]}"><title>${esc(p.label)}: ${p.value}</title></rect>`).join("");
  } else {
    const line = pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
    if (type === "area") body += `<polygon points="${PAD},${H - PAD} ${line} ${(PAD + iw).toFixed(1)},${H - PAD}" fill="${PALETTE[0]}" opacity=".28"/>`;
    body += `<polyline points="${line}" fill="none" stroke="${PALETTE[0]}" stroke-width="2.5" stroke-linejoin="round"/>`;
    body += pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${PALETTE[i % 8]}"><title>${esc(pairs[i].label)}: ${pairs[i].value}</title></circle>`).join("");
  }
  body += pairs.map((p, i) => labelText(pts[i][0], H - PAD + 15, p.label)).join("");
  return svgWrap(`${v.title}: ${pairs.map((p) => `${p.label} ${p.value}`).join(", ")}`, body);
}

function graphSvg(v) {
  const { names, links } = parseGraph(v.nodes, v.edges);
  if (!names.length) return emptySvg(v.title || "Graph");
  const pos = new Map(names.map((name, i) => {
    const a = (i / names.length) * Math.PI * 2 - Math.PI / 2;
    return [name, names.length === 1 ? [160, 90] : [160 + 104 * Math.cos(a), 90 + 62 * Math.sin(a)]];
  }));
  let body = `<defs><marker id="viz-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" opacity=".6"/></marker></defs>`;
  body += links.map((l) => {
    const [x1, y1] = pos.get(l.a), [x2, y2] = pos.get(l.b);
    const d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    return `<line x1="${(x1 + ux * 17).toFixed(1)}" y1="${(y1 + uy * 17).toFixed(1)}" x2="${(x2 - ux * 19).toFixed(1)}" y2="${(y2 - uy * 19).toFixed(1)}" stroke="currentColor" opacity=".45" stroke-width="1.6"${l.directed ? ' marker-end="url(#viz-arrow)"' : ""}/>`;
  }).join("");
  body += names.map((name, i) => {
    const [x, y] = pos.get(name);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="${PALETTE[i % 8]}" opacity=".9"/><text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="650" fill="#0b1512">${esc(name.slice(0, 7))}</text>`;
  }).join("");
  return svgWrap(`${v.title}: nodes ${names.join(", ")}`, body);
}

function functionSvg(v) {
  let xmin = num(v.xmin, -6.28), xmax = num(v.xmax, 6.28);
  if (!(xmax > xmin)) { xmin = -6.28; xmax = 6.28; }
  const pts = [];
  for (let i = 0; i <= 96; i++) {
    const x = xmin + ((xmax - xmin) * i) / 96;
    const y = evalExpr(v.expr, x);
    pts.push([x, Number.isFinite(y) && Math.abs(y) < 1e6 ? y : null]);
  }
  const ys = pts.map((p) => p[1]).filter((y) => y !== null);
  if (!ys.length) return emptySvg(`${v.title}: check the expression`);
  let ymin = Math.min(...ys, 0), ymax = Math.max(...ys, 0);
  if (ymax - ymin < 1e-9) { ymax += 1; ymin -= 1; }
  const iw = W - PAD - 14, ih = H - PAD - 16;
  const sx = (x) => PAD + ((x - xmin) / (xmax - xmin)) * iw;
  const sy = (y) => 10 + (1 - (y - ymin) / (ymax - ymin)) * ih;
  let d = "", pen = false;
  for (const [x, y] of pts) {
    if (y === null) { pen = false; continue; }
    d += `${pen ? "L" : "M"}${sx(x).toFixed(1)} ${sy(Math.max(ymin, Math.min(ymax, y))).toFixed(1)} `;
    pen = true;
  }
  const zeroY = ymin < 0 && ymax > 0 ? `<line x1="${PAD}" y1="${sy(0).toFixed(1)}" x2="${W - 10}" y2="${sy(0).toFixed(1)}" stroke="currentColor" opacity=".3"/>` : "";
  const zeroX = xmin < 0 && xmax > 0 ? `<line x1="${sx(0).toFixed(1)}" y1="10" x2="${sx(0).toFixed(1)}" y2="${H - PAD}" stroke="currentColor" opacity=".3"/>` : "";
  return svgWrap(`${v.title}: f(x) = ${v.expr}`, axis + zeroY + zeroX + `<path d="${d}" fill="none" stroke="${PALETTE[1]}" stroke-width="2.5" stroke-linejoin="round"/>` + labelText(PAD, H - 8, xmin.toFixed(1)) + labelText(W - 24, H - 8, xmax.toFixed(1)));
}

function algorithmSvg(v, stepIndex = -1) {
  const values = parseNumbers(v.values);
  if (!values.length) return emptySvg(v.title || "Algorithm");
  const steps = sortSteps(values, v.algorithm);
  const idx = stepIndex < 0 ? steps.length - 1 : Math.min(stepIndex, steps.length - 1);
  const { arr, hi } = steps[idx];
  const max = Math.max(...arr.map(Math.abs), 1);
  const iw = W - PAD - 14, ih = H - PAD - 30, step = iw / arr.length;
  const body = axis + arr.map((value, i) => {
    const h = (Math.abs(value) / max) * ih;
    return `<rect x="${(PAD + step * i + 3).toFixed(1)}" y="${(H - PAD - h).toFixed(1)}" width="${Math.max(step - 6, 4).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${hi.includes(i) ? PALETTE[4] : PALETTE[0]}" opacity=".9"/>` + labelText(PAD + step * (i + 0.5), H - PAD + 15, String(value));
  }).join("") + labelText(160, 18, `step ${idx} / ${steps.length - 1}`);
  return svgWrap(`${v.title}: ${arr.join(", ")}`, body);
}

function heatmapSvg(v) {
  const rows = parseHeatmap(v.data);
  if (!rows.length) return emptySvg(v.title || "Heatmap");
  const cols = Math.max(...rows.map((r) => r.cells.length));
  const max = Math.max(...rows.flatMap((r) => r.cells.map(Math.abs)), 1);
  const cw = Math.min(44, (W - 76) / cols), ch = Math.min(34, (H - 30) / rows.length);
  let body = "";
  rows.forEach((row, r) => {
    body += labelText(62, 34 + r * ch + ch / 2, row.label, "end");
    row.cells.forEach((cell, c) => {
      body += `<rect x="${(70 + c * cw).toFixed(1)}" y="${(26 + r * ch).toFixed(1)}" width="${(cw - 4).toFixed(1)}" height="${(ch - 4).toFixed(1)}" rx="4" fill="${PALETTE[0]}" opacity="${(0.14 + 0.82 * (Math.abs(cell) / max)).toFixed(2)}"><title>${esc(row.label)}: ${cell}</title></rect>`;
      body += `<text x="${(70 + c * cw + cw / 2 - 2).toFixed(1)}" y="${(26 + r * ch + ch / 2 + 1).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor">${cell}</text>`;
    });
  });
  return svgWrap(`${v.title} heatmap`, body);
}

function treeSvg(v) {
  const { children, roots } = parseTree(v.data);
  if (!roots.length) return emptySvg(v.title || "Tree");
  const levels = [];
  const seen = new Set();
  let frontier = roots.filter((r) => !seen.has(r));
  while (frontier.length && levels.length < 5) {
    frontier.forEach((n) => seen.add(n));
    levels.push(frontier.slice(0, 10));
    frontier = [...new Set(frontier.flatMap((n) => children.get(n) ?? []))].filter((n) => !seen.has(n));
  }
  const pos = new Map();
  levels.forEach((level, li) => level.forEach((name, i) => pos.set(name, [((i + 1) * W) / (level.length + 1), 30 + li * ((H - 52) / Math.max(levels.length - 1, 1)) ])));
  let body = "";
  for (const [parent, kids] of children) for (const kid of kids) {
    if (!pos.has(parent) || !pos.has(kid)) continue;
    const [x1, y1] = pos.get(parent), [x2, y2] = pos.get(kid);
    body += `<path d="M${x1.toFixed(1)} ${(y1 + 11).toFixed(1)} C ${x1.toFixed(1)} ${(y1 + 26).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - 26).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - 11).toFixed(1)}" fill="none" stroke="currentColor" opacity=".4"/>`;
  }
  body += [...pos.entries()].map(([name, [x, y]], i) =>
    `<rect x="${(x - 34).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="68" height="22" rx="11" fill="${PALETTE[i % 8]}" opacity=".88"/><text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="650" fill="#0b1512">${esc(name.slice(0, 11))}</text>`).join("");
  return svgWrap(`${v.title} tree`, body);
}

function statsSvg(v) {
  const pairs = parsePairs(v.data).slice(0, 4);
  if (!pairs.length) return emptySvg(v.title || "Stats");
  const step = W / pairs.length;
  const body = pairs.map((p, i) =>
    `<text x="${(step * (i + 0.5)).toFixed(1)}" y="88" text-anchor="middle" font-size="30" font-weight="750" fill="${PALETTE[i % 8]}">${esc(String(p.value))}${esc(v.unit ?? "")}</text>` +
    labelText(step * (i + 0.5), 114, p.label)).join("");
  return svgWrap(`${v.title}: ${pairs.map((p) => `${p.label} ${p.value}`).join(", ")}`, body);
}

function compareSvg(v) {
  const rows = parseCompare(v.data);
  if (!rows.length) return emptySvg(v.title || "Compare");
  const max = Math.max(...rows.flatMap((r) => [Math.abs(r.left), Math.abs(r.right)]), 1);
  const rh = Math.min(38, (H - 44) / rows.length);
  let body = `<rect x="96" y="10" width="10" height="10" rx="2" fill="${PALETTE[3]}"/>` + labelText(112, 19, v.left || "Left", "start")
    + `<rect x="176" y="10" width="10" height="10" rx="2" fill="${PALETTE[0]}"/>` + labelText(192, 19, v.right || "Right", "start");
  rows.forEach((row, i) => {
    const y = 34 + i * rh;
    body += labelText(88, y + rh / 2, row.label, "end");
    body += `<rect x="96" y="${y.toFixed(1)}" width="${((Math.abs(row.left) / max) * 200).toFixed(1)}" height="${(rh / 2 - 3).toFixed(1)}" rx="3" fill="${PALETTE[3]}" opacity=".9"><title>${esc(v.left)}: ${row.left}</title></rect>`;
    body += `<rect x="96" y="${(y + rh / 2).toFixed(1)}" width="${((Math.abs(row.right) / max) * 200).toFixed(1)}" height="${(rh / 2 - 3).toFixed(1)}" rx="3" fill="${PALETTE[0]}" opacity=".9"><title>${esc(v.right)}: ${row.right}</title></rect>`;
  });
  return svgWrap(`${v.title}: ${v.left} vs ${v.right}`, body);
}

function playgroundSvg(v) {
  const lines = String(v.code ?? "").split("\n").slice(0, 7);
  const body = `<rect x="14" y="14" width="292" height="152" rx="12" fill="currentColor" opacity=".07"/>`
    + `<circle cx="34" cy="34" r="5" fill="${PALETTE[4]}"/><circle cx="52" cy="34" r="5" fill="${PALETTE[2]}"/><circle cx="70" cy="34" r="5" fill="${PALETTE[0]}"/>`
    + labelText(286, 38, v.lang || "js", "end")
    + lines.map((line, i) => `<text x="28" y="${64 + i * 16}" font-size="11" font-family="ui-monospace,monospace" fill="currentColor" opacity=".85">${esc(line.slice(0, 42))}</text>`).join("");
  return svgWrap(`${v.title} playground (${v.lang || "js"})`, body);
}

export function renderSvg(id, v = {}, stepIndex = -1) {
  switch (id) {
    case "chart": return chartSvg(v);
    case "graph": return graphSvg(v);
    case "function-plot": return functionSvg(v);
    case "algorithm": return algorithmSvg(v, stepIndex);
    case "playground": return playgroundSvg(v);
    case "heatmap": return heatmapSvg(v);
    case "tree": return treeSvg(v);
    case "stats": return statsSvg(v);
    case "compare": return compareSvg(v);
    default: return emptySvg("Visualizer");
  }
}

export function dataSummary(id, v = {}) {
  switch (id) {
    case "chart": case "stats": return parsePairs(v.data).map((p) => `${p.label}: ${p.value}`).join(", ");
    case "graph": { const g = parseGraph(v.nodes, v.edges); return `Nodes ${g.names.join(", ")}; edges ${g.links.map((l) => `${l.a}${l.directed ? "->" : "-"}${l.b}`).join(", ")}`; }
    case "function-plot": return `f(x) = ${v.expr} from ${v.xmin} to ${v.xmax}`;
    case "algorithm": return `${v.algorithm}: ${parseNumbers(v.values).join(", ")}`;
    case "playground": return `${v.lang || "js"} snippet, ${String(v.code ?? "").split("\n").length} lines`;
    case "heatmap": return parseHeatmap(v.data).map((r) => `${r.label}: ${r.cells.join(", ")}`).join("; ");
    case "tree": return String(v.data ?? "");
    case "compare": return parseCompare(v.data).map((r) => `${r.label} ${v.left} ${r.left} vs ${v.right} ${r.right}`).join(", ");
    default: return "";
  }
}
