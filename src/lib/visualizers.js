/** Visualizers (Ft slice D): canonical MDX components + curated external
 * visualizers. Pure, dependency-free, offline: inline SVG string previews,
 * safe expression parser (no eval), snippet builders, settings normalising.
 * Sample data is labelled SAMPLE in every UI. External embeds load only on
 * an explicit click; sites that block framing keep an "Open website" path. */

export const CHART_TYPES = ["bar", "line", "area", "pie", "donut", "scatter"];
export const ALGORITHMS = ["bubble", "selection", "insertion", "quick", "binary-search", "linear-search"];
/* Canonical MDX props (platform registry / Portfolio / InkForge parity):
 * Algorithm{title,type,data,target} Tree{title,children indented lines}
 * Compare{title,before,after,beforeLabel,afterLabel} Chart{type,title,data,unit}
 * Graph{title,nodes,edges} FunctionPlot{title,expr,xmin,xmax}
 * Playground{title,lang,children} Heatmap/Stats{title,data,unit}
 * Visualizer{provider,url,title}. Slice-D props (algorithm/values,
 * Tree data, Compare left/right/data, Heatmap row matrix, Graph A->B)
 * stay accepted as legacy aliases in parsers/settings, never emitted. */
export function canonicalAlgorithm(v = {}) {
  const raw = String((typeof v === "string" ? v : v.type ?? v.algorithm) ?? "").trim().toLowerCase().replace(/-sort$/, "");
  return ALGORITHMS.includes(raw) ? raw : "bubble";
}
export const VIZ_CATEGORIES = ["all", "charts", "graph", "math", "code", "data", "external"];

export const VISUALIZERS = [
  { id: "chart", name: "Chart", category: "charts", blurb: "Bar, line, area, pie, donut or scatter from Label:value data.",
    sample: { title: "Scores", type: "bar", data: "Java:80,Spring:90,Kafka:65,Redis:72", unit: "points" },
    fields: [["title", "Title"], ["data", "Data (Label:value, …)"], ["unit", "Unit (optional)"]] },
  { id: "graph", name: "Graph", category: "graph", blurb: "Nodes and edges; A->B draws an arrow.",
    sample: { title: "Services", nodes: "Web,API,DB,Cache,Queue", edges: "Web->API,API->DB,API->Cache,API->Queue" },
    fields: [["title", "Title"], ["nodes", "Nodes (comma list)"], ["edges", "Edges (A-B or A->B, …)"]] },
  { id: "function-plot", name: "FunctionPlot", category: "math", blurb: "Plot f(x): sin, cos, tan, sinh, sqrt, abs, exp, log, min, max, pow, ^, pi, e.",
    sample: { title: "sin(x)", expr: "sin(x)", xmin: "-6.28", xmax: "6.28" },
    fields: [["title", "Title"], ["expr", "f(x) expression"], ["xmin", "x min"], ["xmax", "x max"]] },
  { id: "algorithm", name: "Algorithm", category: "code", blurb: "Step through sorting / searching, bar by bar.",
    sample: { title: "Bubble sort", type: "bubble", data: "5,2,8,1,9,3", target: "" },
    fields: [["title", "Title"], ["data", "Data (comma list)"], ["target", "Target (search types)"]] },
  { id: "playground", name: "Playground", category: "code", blurb: "Runnable snippet card; runs sandboxed on tap only.",
    sample: { title: "Hello JS", lang: "js", code: "const xs = [3, 1, 4];\nconsole.log(xs.sort().join(','));" },
    fields: [["title", "Title"], ["lang", "Language"], ["code", "Code"]] },
  { id: "heatmap", name: "Heatmap", category: "data", blurb: "Intensity cells from Label:value data.",
    sample: { title: "Study heat", data: "Mon:3,Tue:5,Wed:2,Thu:4,Fri:6", unit: "commits" },
    fields: [["title", "Title"], ["data", "Data (Label:value, …)"], ["unit", "Unit (optional)"]] },
  { id: "tree", name: "Tree", category: "graph", blurb: "Indented lines, 2 spaces per level.",
    sample: { title: "Platform", children: "Gokul\n  Portfolio\n    Blog\n    Courses\n  GSpace\n  InkForge" },
    fields: [["title", "Title"], ["children", "Tree (indented lines)"]] },
  { id: "stats", name: "Stats", category: "data", blurb: "Big-number row from Label:value data.",
    sample: { title: "At a glance", data: "Apps:5,Projects:12,Stars:340", unit: "" },
    fields: [["title", "Title"], ["data", "Data (Label:value, …)"], ["unit", "Unit (optional)"]] },
  { id: "compare", name: "Compare", category: "charts", blurb: "Before / after image slider (https images).",
    sample: { title: "Before vs after", before: "https://example.com/before.png", after: "https://example.com/after.png", beforeLabel: "Before", afterLabel: "After" },
    fields: [["title", "Title"], ["before", "Before image (https)"], ["after", "After image (https)"], ["beforeLabel", "Before label"], ["afterLabel", "After label"]] },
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
const clampList = (arr, max) => arr.slice(0, max);

// Strict numeric token (platform MDX parity): "" / "0x10" / "Infinity"
// are not numbers — Number("")===0 used to draw a fake zero bar/cell
// whenever a data field was cleared.
const numToken = (token) => {
  const text = String(token ?? "").trim();
  return /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(text) ? Number(text) : NaN;
};
export function parsePairs(data) {
  return clampList(String(data ?? "").split(",").map((part) => {
    const i = part.lastIndexOf(":");
    if (i < 0) return null;
    const label = part.slice(0, i).trim().slice(0, 40);
    const value = numToken(part.slice(i + 1));
    return label && Number.isFinite(value) ? { label, value } : null;
  }).filter(Boolean), 24);
}
export function parseNumbers(data) {
  return clampList(String(data ?? "").split(/[,\s]+/).map(numToken).filter(Number.isFinite), 24);
}
export function parseGraph(nodes, edges) {
  const names = [...new Set(clampList(String(nodes ?? "").split(",").map((s) => s.trim().slice(0, 24)).filter(Boolean), 16))];
  const links = clampList(String(edges ?? "").split(",").map((part) => {
    const text = part.trim();
    // Match against known names (longest first) so hyphenated node names
    // like API-Server survive the canonical A-B edge form.
    for (const a of [...names].sort((x, y) => y.length - x.length)) {
      if (!text.startsWith(a)) continue;
      const rest = text.slice(a.length).trimStart();
      const sep = rest.startsWith("->") ? "->" : rest.startsWith("-") ? "-" : null;
      if (!sep) continue;
      const b = rest.slice(sep.length).trim();
      if (names.includes(b) && a !== b) return { a, b, directed: sep === "->" };
    }
    return null;
  }).filter(Boolean), 40);
  // Duplicate / reversed edges drew the same line repeatedly (darker,
  // arrowheads stacked); one link per pair, directed wins.
  const byPair = new Map();
  for (const l of links) {
    const key = [l.a, l.b].sort().join("\u0000");
    const prev = byPair.get(key);
    if (!prev) byPair.set(key, l);
    else if (l.directed && !prev.directed) byPair.set(key, l);
  }
  return { names, links: [...byPair.values()] };
}
export function parseHeatmap(data) {
  const src = String(data ?? "");
  if (!src.includes(";")) return parsePairs(src).map((p) => ({ label: p.label, cells: [p.value] }));
  return clampList(src.split(";").map((row) => {
    const i = row.indexOf(":");
    if (i < 0) return null;
    const label = row.slice(0, i).trim().slice(0, 24);
    const cells = clampList(row.slice(i + 1).split(",").map(numToken).filter(Number.isFinite), 16);
    return label && cells.length ? { label, cells } : null;
  }).filter(Boolean), 12);
}
export function parseTree(data) {
  const src = String(data ?? "");
  const children = new Map();
  const add = (parent, kid) => {
    if (!children.has(parent)) children.set(parent, []);
    if (kid && !children.get(parent).includes(kid) && children.get(parent).length < 10) children.get(parent).push(kid);
  };
  // Instance tree alongside the legacy name map: the same label under two
  // parents (index.tsx in two folders) is two nodes, not one merged node
  // whose second branch silently vanished from preview + snippet lines.
  const roots = [];
  const byName = new Map();
  const nodeFor = (name) => {
    if (!byName.has(name)) { const node = { name, children: [] }; byName.set(name, node); roots.push(node); }
    return byName.get(name);
  };
  if (src.includes("|") || src.includes(";") || (!src.includes("\n") && src.includes(":"))) {
    // Legacy slice-D alias: Parent:Child|Child;Child:Leaf
    for (const part of src.split(";")) {
      const i = part.indexOf(":");
      if (i < 0) continue;
      const parent = part.slice(0, i).trim().slice(0, 32);
      const kids = clampList(part.slice(i + 1).split("|").map((x) => x.trim().slice(0, 32)).filter(Boolean), 10);
      if (parent && kids.length) {
        const parentNode = nodeFor(parent);
        kids.forEach((kid) => {
          add(parent, kid);
          const kidNode = byName.get(kid) && roots.includes(byName.get(kid)) && kid !== parent
            ? byName.get(kid) : { name: kid, children: [] };
          if (!byName.has(kid)) byName.set(kid, kidNode);
          const ri = roots.indexOf(kidNode);
          if (ri >= 0 && kidNode !== parentNode) roots.splice(ri, 1);
          if (!parentNode.children.some((c) => c.name === kid) && parentNode.children.length < 10) parentNode.children.push(kidNode);
        });
      }
    }
  } else {
    // Canonical: indented lines, 2 spaces (or a tab) per level.
    const stack = [];
    for (const line of clampList(src.split("\n"), 60)) {
      if (!line.trim()) continue;
      const indent = line.match(/^[ \t]*/)[0].replace(/\t/g, "  ").length;
      const depth = Math.min(Math.floor(indent / 2), 8);
      const name = line.trim().slice(0, 32);
      while (stack.length && stack[stack.length - 1].depth >= depth) stack.pop();
      const node = { name, children: [] };
      if (stack.length) {
        add(stack[stack.length - 1].name, name);
        if (stack[stack.length - 1].node.children.length < 10) stack[stack.length - 1].node.children.push(node);
      } else {
        if (!children.has(name)) children.set(name, children.get(name) ?? []);
        roots.push(node);
      }
      if (!byName.has(name)) byName.set(name, node);
      stack.push({ name, depth, node });
    }
  }
  const childSet = new Set([...children.values()].flat());
  const legacyRoots = [...children.keys()].filter((k) => !childSet.has(k));
  return { children, roots: legacyRoots.length ? legacyRoots : [...children.keys()].slice(0, 1), tree: roots };
}
export function treeToLines(data) {
  const { tree } = parseTree(data);
  const lines = [];
  const walk = (node, depth) => {
    if (lines.length >= 60 || depth > 8) return;
    lines.push(`${"  ".repeat(depth)}${node.name}`);
    node.children.forEach((kid) => walk(kid, depth + 1));
  };
  tree.forEach((r) => walk(r, 0));
  return lines.join("\n");
}
export function parseCompare(data) {
  return clampList(String(data ?? "").split(",").map((part) => {
    const bits = part.split(":").map((s) => s.trim());
    if (bits.length !== 3 || !bits[0]) return null;
    const left = numToken(bits[1]), right = numToken(bits[2]);
    return Number.isFinite(left) && Number.isFinite(right) ? { label: bits[0].slice(0, 32), left, right } : null;
  }).filter(Boolean), 12);
}

/* Safe f(x): recursive descent, no eval, bounded length/depth. */
const FUNCS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, log: Math.log10, ln: Math.log, floor: Math.floor, ceil: Math.ceil, round: Math.round };
const FUNCS2 = { min: Math.min, max: Math.max, pow: Math.pow }; // two-arg, comma only between args (platform/InkForge/Portfolio parity)
export function evalExpr(expr, x) {
  const src = String(expr ?? "").slice(0, 120).toLowerCase().replace(/\s+/g, "");
  if (!src || /[^0-9xpiea-z+\-*/%^().,]/.test(src)) return NaN;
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
      if (peek() === "*" || peek() === "/" || peek() === "%") { const op = src[pos++]; const r = parseFactor(depth + 1); v = op === "*" ? v * r : op === "/" ? v / r : v % r; }
      else if (peek() === "(" || peek() === "x" || /[a-z0-9.]/.test(peek() ?? "")) v *= parseFactor(depth + 1); // implicit multiply: 2x, x2, 2sin(x)
      else return v;
    }
  }
  function parseFactor(depth) {
    // Power binds tighter than unary minus: -2^2 = -(2^2) = -4, 2^-2 = 1/4.
    if (peek() === "-") { pos++; return -parseFactor(depth + 1); }
    if (peek() === "+") { pos++; return parseFactor(depth + 1); }
    let v = parseAtom(depth + 1);
    if (src.startsWith("**", pos)) { pos += 2; v = Math.pow(v, parseFactor(depth + 1)); }
    else if (peek() === "^") { pos++; v = Math.pow(v, parseFactor(depth + 1)); }
    return v;
  }
  function parseAtom(depth) {
    if (depth > 24) throw new Error("deep");
    if (peek() === "(") { pos++; const v = parseExpr(depth + 1); if (peek() !== ")") throw new Error("paren"); pos++; return v; }
    const numMatch = src.slice(pos).match(/^(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?/);
    if (numMatch) { pos += numMatch[0].length; return Number(numMatch[0]); }
    const word = src.slice(pos).match(/^[a-z]+/);
    if (word) {
      pos += word[0].length;
      if (word[0] === "x") return x;
      if (word[0] === "pi") return Math.PI;
      if (word[0] === "e") return Math.E;
      const fn = FUNCS[word[0]], fn2 = FUNCS2[word[0]];
      if ((fn || fn2) && peek() === "(") {
        pos++; const v = parseExpr(depth + 1);
        if (fn2) { if (peek() !== ",") throw new Error("args"); pos++; const w = parseExpr(depth + 1); if (peek() !== ")") throw new Error("paren"); pos++; return fn2(v, w); }
        if (peek() !== ")") throw new Error("paren"); pos++; return fn(v);
      }
      throw new Error("word");
    }
    throw new Error("atom");
  }
  try {
    const v = parseExpr(0);
    return pos === src.length && Number.isFinite(v) ? v : NaN;
  } catch { return NaN; }
}

export function sortSteps(values, algorithm = "bubble", target) {
  const type = canonicalAlgorithm(algorithm);
  const a = [...values].slice(0, 16);
  if (type === "binary-search" || type === "linear-search") {
    const arr = type === "binary-search" ? [...a].sort((x, y) => x - y) : a;
    const goal = numToken(target);
    const steps = [{ arr: [...arr], hi: [] }];
    // Cleared/junk target is not 0: Number("")===0 used to "find" a 0
    // the user never searched for.
    if (!Number.isFinite(goal)) return steps;
    if (type === "linear-search") {
      for (let i = 0; i < arr.length; i++) { steps.push({ arr: [...arr], hi: [i] }); if (arr[i] === goal) break; }
    } else {
      let lo = 0, hi = arr.length - 1;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        steps.push({ arr: [...arr], hi: [mid] });
        if (arr[mid] === goal) break;
        if (arr[mid] < goal) lo = mid + 1; else hi = mid - 1;
      }
    }
    return steps.slice(0, 240);
  }
  const steps = [{ arr: [...a], hi: [] }];
  const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; steps.push({ arr: [...a], hi: [i, j] }); };
  if (type === "selection") {
    for (let i = 0; i < a.length; i++) { let m = i; for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; if (m !== i) swap(i, m); }
  } else if (type === "insertion") {
    for (let i = 1; i < a.length; i++) { let j = i; while (j > 0 && a[j] < a[j - 1]) { swap(j, j - 1); j--; } }
  } else if (type === "quick") {
    const qs = (lo, hi) => {
      if (lo >= hi) return;
      const pivot = a[hi]; let i = lo;
      for (let j = lo; j < hi; j++) if (a[j] < pivot) { if (i !== j) swap(i, j); i++; }
      if (i !== hi) swap(i, hi);
      qs(lo, i - 1); qs(i + 1, hi);
    };
    qs(0, a.length - 1);
  } else {
    for (let end = a.length - 1; end > 0; end--) for (let i = 0; i < end; i++) if (a[i] > a[i + 1]) swap(i, i + 1);
  }
  return steps.slice(0, 240);
}
export const algorithmSteps = sortSteps;

/* ---- MDX snippets (canonical props) ---- */
const asValues = (id, v) => {
  const base = v && typeof v === "object" && !Array.isArray(v) ? v : {};
  const title = String(base.title ?? "").trim() || VISUALIZERS.find((d) => d.id === id)?.name || "Visualizer";
  return { ...base, title };
};
export function plotRange(v = {}) {
  let xmin = numToken(v.xmin), xmax = numToken(v.xmax);
  if (!Number.isFinite(xmin)) xmin = -6.28;
  if (!Number.isFinite(xmax)) xmax = 6.28;
  if (!(xmax > xmin)) { xmin = -6.28; xmax = 6.28; }
  return [xmin, xmax];
}
export function snippetFor(id, v = {}) {
  v = asValues(id, v);
  const t = attr(v.title);
  const unit = v.unit ? ` unit="${attr(v.unit)}"` : "";
  switch (id) {
    case "chart": return `<Chart type="${CHART_TYPES.includes(v.type) ? v.type : "bar"}" title="${t}" data="${attr(v.data)}"${unit} />`;
    case "graph": return `<Graph title="${t}" nodes="${attr(v.nodes)}" edges="${attr(String(v.edges ?? "").replace(/->/g, "-"))}" />`;
    case "function-plot": { const [xmin, xmax] = plotRange(v); return `<FunctionPlot title="${t}" expr="${attr(v.expr)}" xmin="${xmin}" xmax="${xmax}" />`; }
    case "algorithm": {
      const type = canonicalAlgorithm(v);
      const target = type.includes("search") && Number.isFinite(numToken(v.target)) ? ` target="${attr(String(v.target).trim())}"` : "";
      return `<Algorithm title="${t}" type="${type}" data="${attr(v.data ?? v.values)}"${target} />`;
    }
    case "playground": return `<Playground title="${t}" lang="${["js", "html", "css"].includes(v.lang) ? v.lang : "js"}">\n${String(v.code ?? v.children ?? "").slice(0, 2000).replace(/<\/(playground)/gi, "<\\/$1")}\n</Playground>`;
    case "heatmap": {
      // Legacy row matrix expands to canonical Label:value cells (values kept).
      const data = String(v.data ?? "").includes(";")
        ? parseHeatmap(v.data).flatMap((r) => r.cells.map((c, i) => `${r.label}${i + 1}:${c}`)).join(",")
        : v.data;
      return `<Heatmap title="${t}" data="${attr(data)}"${unit} />`;
    }
    case "tree": {
      const lines = v.children ?? (v.data ? treeToLines(v.data) : "");
      const body = String(lines).split("\n").map((line) => esc(line.replace(/\t/g, "  "))).join("\n");
      return `<Tree title="${t}">\n${body}\n</Tree>`;
    }
    case "stats": return `<Stats title="${t}" data="${attr(v.data)}"${unit} />`;
    case "compare": {
      const before = validExternalUrl(v.before) ?? "https://example.com/before.png";
      const after = validExternalUrl(v.after) ?? "https://example.com/after.png";
      return `<Compare title="${t}" before="${attr(before)}" after="${attr(after)}" beforeLabel="${attr(v.beforeLabel ?? v.left ?? "Before")}" afterLabel="${attr(v.afterLabel ?? v.right ?? "After")}" />`;
    }
    default: return "";
  }
}
export function externalSnippet(item) {
  const safe = item && typeof item === "object" ? item : {};
  return `<Visualizer provider="${attr(safe.id)}" url="${attr(safe.url)}" title="${attr(safe.name)}" />`;
}
export function validExternalUrl(url) {
  try {
    const u = new URL(String(url ?? "").trim());
    if (u.protocol !== "https:" || u.username || u.password) return null;
    const host = u.hostname.toLowerCase().replace(/\.$/, "");
    if (!host.includes(".") || host.startsWith("[")) return null;
    if (/(^|\.)(localhost|local|internal|home|lan|corp|invalid|test)$/.test(host)) return null;
    const labels = host.split(".");
    if (labels.some((l) => !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(l))) return null;
    if (/^\d+$/.test(labels[labels.length - 1])) {
      // IPv4 literal: public addresses only.
      if (labels.length !== 4 || labels.some((l) => Number(l) > 255)) return null;
      const [a, b] = labels.map(Number);
      const priv = a === 0 || a === 10 || a === 127 || a >= 224
        || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254)
        || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 0 || b === 88 || b === 168))
        || (a === 198 && (b === 18 || b === 19 || b === 51)) || (a === 203 && b === 0);
      if (priv) return null;
    }
    return u.href;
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
      for (const [k, val] of Object.entries(v)) if (typeof val === "string") clean[k] = cleanText(val, k === "code" || k === "children" ? 2000 : 400);
      if (Object.keys(clean).length) overrides[id] = clean;
    }
  }
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "tool";
  const customRaw = (Array.isArray(s.customExternal) ? s.customExternal : []).map((item, i) => {
    if (!item || typeof item !== "object") return null;
    const url = validExternalUrl(item.url);
    const name = cleanText(item.name, 60).trim();
    if (!url || !name) return null;
    // Stable id from name+url: deleting an earlier entry must not rename
    // the rest (index ids shifted, so hidden state landed on the wrong tool).
    let hash = 0;
    for (const ch of `${name}\n${url}`) hash = ((hash * 31) + ch.codePointAt(0)) >>> 0;
    return { id: `custom-${slug(name)}-${hash.toString(36)}`, legacyId: `custom-${i}-${slug(name)}`, name, category: "external", blurb: cleanText(item.blurb, 120) || "Your saved visualizer.", url, embed: item.embed === true || item.embed === url ? url : null, custom: true };
  }).filter(Boolean);
  // Adding the same name+link twice minted two entries with one id:
  // hide/delete then hit both and list keys collided. Keep one, embed wins.
  const deduped = [];
  for (const c of customRaw) {
    const prev = deduped.find((d) => d.id === c.id);
    if (!prev) deduped.push(c);
    else if (!prev.embed && c.embed) prev.embed = c.embed;
  }
  const customExternal = clampList(deduped, 24).map(({ legacyId, ...rest }) => rest);
  const legacyHidden = new Map(customRaw.map((c) => [c.legacyId, c.id]));
  const hiddenExternal = [...new Set((Array.isArray(s.hiddenExternal) ? s.hiddenExternal : [])
    .map((id) => legacyHidden.get(id) ?? id)
    .filter((id) => extIds.has(id) || customExternal.some((c) => c.id === id)))];
  return {
    hidden: [...new Set((Array.isArray(s.hidden) ? s.hidden : []).filter((id) => ids.has(id)))],
    hiddenExternal,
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
  const override = settings?.overrides?.[def.id] ?? {};
  const v = { ...def.sample, ...override };
  // Stored junk/legacy type or lang must not leave the edit select blank
  // while the preview silently uses the fallback.
  if (def.id === "chart" && !CHART_TYPES.includes(v.type)) v.type = "bar";
  if (def.id === "algorithm") v.type = canonicalAlgorithm(v);
  if (def.id === "playground" && !["js", "html", "css"].includes(v.lang)) v.lang = "js";
  // Legacy slice-D overrides migrate to canonical keys on read (kept working).
  if (def.id === "algorithm") {
    if (override.type === undefined && override.algorithm !== undefined) v.type = canonicalAlgorithm(override);
    if (override.data === undefined && override.values !== undefined) v.data = override.values;
    delete v.algorithm; delete v.values;
  }
  if (def.id === "tree" && override.children === undefined && override.data !== undefined) { v.children = treeToLines(override.data); delete v.data; }
  if (def.id === "compare") {
    if (override.beforeLabel === undefined && override.left !== undefined) v.beforeLabel = override.left;
    if (override.afterLabel === undefined && override.right !== undefined) v.afterLabel = override.right;
    if (override.data !== undefined && override.before === undefined && override.after === undefined) { delete v.before; delete v.after; }
    delete v.left; delete v.right;
  }
  if (def.id === "playground" && override.code === undefined && override.children !== undefined) v.code = override.children;
  return v;
}
export function allExternal(settings) {
  return [...EXTERNAL_VISUALIZERS, ...(settings?.customExternal ?? [])];
}
export function matchesQuery(haystack, query) {
  const q = String(query ?? "").trim().toLowerCase();
  if (!q) return true;
  const h = String(haystack ?? "").toLowerCase();
  return q.split(/\s+/).every((word) => { const bare = word.replace(/[^a-z0-9]/g, ""); return h.includes(word) || (bare.length >= 3 && h.replace(/[^a-z0-9]/g, "").includes(bare)); });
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
const fmtNum = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  if (n !== 0 && (Math.abs(n) >= 1e7 || Math.abs(n) < 0.001)) return n.toExponential(1).replace("e+", "e");
  return String(Math.round(n * 1000) / 1000);
};
const labelText = (x, y, text, anchor = "middle") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="10" fill="currentColor" opacity=".8">${esc(text)}</text>`;

function chartSvg(v) {
  const pairs = parsePairs(v.data);
  if (!pairs.length) return emptySvg(v.title || "Chart");
  const type = CHART_TYPES.includes(v.type) ? v.type : "bar";
  const iw = W - PAD - 14, ih = H - PAD - 16;
  if (type === "pie" || type === "donut") {
    const scale = Math.max(...pairs.map((p) => Math.abs(p.value)), 0) || 1;
    const total = pairs.reduce((s, p) => s + Math.abs(p.value) / scale, 0) || 1;
    let angle = -Math.PI / 2, body = "";
    pairs.forEach((p, i) => {
      const sweep = ((Math.abs(p.value) / scale) / total) * Math.PI * 2;
      const x1 = 110 + 62 * Math.cos(angle), y1 = 90 + 62 * Math.sin(angle);
      const ix1 = 110 + 34 * Math.cos(angle), iy1 = 90 + 34 * Math.sin(angle);
      angle += sweep;
      const x2 = 110 + 62 * Math.cos(angle), y2 = 90 + 62 * Math.sin(angle);
      const ix2 = 110 + 34 * Math.cos(angle), iy2 = 90 + 34 * Math.sin(angle);
      if (sweep >= Math.PI * 2 - 1e-9) {
        // One slice = full circle (an arc back to its start draws nothing).
        body += type === "donut"
          ? `<circle cx="110" cy="90" r="48" fill="none" stroke="${PALETTE[i % 8]}" stroke-width="28" opacity=".88"/>`
          : `<circle cx="110" cy="90" r="62" fill="${PALETTE[i % 8]}" opacity=".88"/>`;
      } else if (type === "donut") {
        body += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A62 62 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L${ix2.toFixed(1)} ${iy2.toFixed(1)} A34 34 0 ${sweep > Math.PI ? 1 : 0} 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z" fill="${PALETTE[i % 8]}" opacity=".88"/>`;
      } else {
        body += `<path d="M110 90 L${x1.toFixed(1)} ${y1.toFixed(1)} A62 62 0 ${sweep > Math.PI ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${PALETTE[i % 8]}" opacity=".88"/>`;
      }
    });
    const shown = pairs.length <= 8 ? pairs : pairs.slice(0, 7);
    shown.forEach((p, i) => {
      body += `<rect x="196" y="${28 + i * 18}" width="10" height="10" rx="2" fill="${PALETTE[i % 8]}"/>` + labelText(212, 37 + i * 18, `${p.label.slice(0, 12)} ${fmtNum(p.value)}`, "start");
    });
    if (pairs.length > 8) body += labelText(212, 37 + 7 * 18, `+${pairs.length - 7} more`, "start");
    return svgWrap(`${v.title}: ${pairs.map((p) => `${p.label} ${p.value}`).join(", ")}`, body);
  }
  // Signed scale: negatives hang below the zero line, never drawn positive.
  const rawMax = Math.max(...pairs.map((p) => p.value), 0);
  const rawMin = Math.min(...pairs.map((p) => p.value), 0);
  const scale = Math.max(Math.abs(rawMax), Math.abs(rawMin)) || 1;
  const vMax = rawMax / scale, vMin = rawMin / scale;
  const vRange = vMax - vMin || 1;
  const yFor = (value) => 16 + ((vMax - value / scale) / vRange) * ih;
  const zeroLine = vMin < 0 ? `<line x1="${PAD}" y1="${yFor(0).toFixed(1)}" x2="${W - 10}" y2="${yFor(0).toFixed(1)}" stroke="currentColor" opacity=".45"/>` : "";
  if (type === "scatter") {
    // Label:value sample data has text labels: x falls back to the
    // point index (numeric labels keep their value), never NaN cx.
    const xOf = (p, i) => { const n = numToken(p.label); return Number.isFinite(n) ? n : i; };
    const xs = pairs.map(xOf);
    const xScale = Math.max(...xs.map(Math.abs), 1);
    let xMax = Math.max(...xs) / xScale, xMin = Math.min(...xs) / xScale;
    if (!(xMax > xMin)) { xMax += 1 / xScale; xMin -= 1 / xScale; }
    const body = axis + zeroLine + pairs.map((p, i) => {
      const cx = PAD + ((xOf(p, i) / xScale - xMin) / (xMax - xMin)) * iw;
      const cy = yFor(p.value);
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" fill="${PALETTE[i % 8]}"><title>${esc(p.label)}: ${p.value}</title></circle>`;
    }).join("");
    return svgWrap(`${v.title} scatter`, body);
  }
  const step = iw / pairs.length;
  const pts = pairs.map((p, i) => [PAD + step * (i + 0.5), yFor(p.value)]);
  let body = axis + zeroLine;
  if (type === "bar") {
    body += pairs.map((p, i) => {
      const top = Math.min(pts[i][1], yFor(0)), height = Math.abs(yFor(0) - pts[i][1]);
      return `<rect x="${(PAD + step * i + 4).toFixed(1)}" y="${top.toFixed(1)}" width="${Math.max(step - 8, 4).toFixed(1)}" height="${height.toFixed(1)}" rx="3" fill="${PALETTE[i % 8]}"><title>${esc(p.label)}: ${p.value}</title></rect>`;
    }).join("");
  } else {
    const line = pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
    if (type === "area") body += `<polygon points="${PAD},${yFor(0).toFixed(1)} ${line} ${(PAD + iw).toFixed(1)},${yFor(0).toFixed(1)}" fill="${PALETTE[0]}" opacity=".28"/>`;
    body += `<polyline points="${line}" fill="none" stroke="${PALETTE[0]}" stroke-width="2.5" stroke-linejoin="round"/>`;
    body += pts.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${PALETTE[i % 8]}"><title>${esc(pairs[i].label)}: ${pairs[i].value}</title></circle>`).join("");
  }
  const labelEvery = Math.max(1, Math.ceil(30 / step));
  body += pairs.map((p, i) => i % labelEvery === 0
    ? labelText(pts[i][0], H - PAD + 15, p.label.slice(0, Math.max(4, Math.floor((step * labelEvery) / 6)))) : "").join("");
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
  const [xmin, xmax] = plotRange(v);
  const pts = [];
  for (let i = 0; i <= 96; i++) {
    const x = xmin + ((xmax - xmin) * i) / 96;
    const y = evalExpr(v.expr, x);
    pts.push([x, Number.isFinite(y) && Math.abs(y) < 1e6 ? y : null]);
  }
  const ys = pts.map((p) => p[1]).filter((y) => y !== null);
  if (!ys.length) return emptySvg(`${v.title}: check the expression`);
  // Asymptotes (tan) used to flatten the whole plot to their extremes:
  // frame on the middle 96% of samples, clamp the spikes.
  const sorted = [...ys].sort((a, b) => a - b);
  let ymin = sorted[Math.floor(sorted.length * 0.02)], ymax = sorted[Math.ceil(sorted.length * 0.98) - 1];
  if (ymin > 0 && sorted[0] <= 0) ymin = Math.min(ymin, 0);
  if (ymax < 0 && sorted[sorted.length - 1] >= 0) ymax = Math.max(ymax, 0);
  if (!(ymax - ymin > 1e-9)) { ymin = Math.min(...ys, 0); ymax = Math.max(...ys, 0); }
  if (ymax - ymin < 1e-9) { ymax += 1; ymin -= 1; }
  const iw = W - PAD - 14, ih = H - PAD - 16;
  const sx = (x) => PAD + ((x - xmin) / (xmax - xmin)) * iw;
  const sy = (y) => 10 + (1 - (y - ymin) / (ymax - ymin)) * ih;
  let d = "", pen = false, prevY = null;
  for (const [x, y] of pts) {
    if (y === null) { pen = false; prevY = null; continue; }
    // Break at discontinuities instead of drawing a fake vertical wall.
    if (pen && prevY !== null && Math.abs(y - prevY) > (ymax - ymin) * 2) pen = false;
    d += `${pen ? "L" : "M"}${sx(x).toFixed(1)} ${sy(Math.max(ymin, Math.min(ymax, y))).toFixed(1)} `;
    pen = true; prevY = y;
  }
  const zeroY = ymin < 0 && ymax > 0 ? `<line x1="${PAD}" y1="${sy(0).toFixed(1)}" x2="${W - 10}" y2="${sy(0).toFixed(1)}" stroke="currentColor" opacity=".3"/>` : "";
  const zeroX = xmin < 0 && xmax > 0 ? `<line x1="${sx(0).toFixed(1)}" y1="10" x2="${sx(0).toFixed(1)}" y2="${H - PAD}" stroke="currentColor" opacity=".3"/>` : "";
  return svgWrap(`${v.title}: f(x) = ${v.expr}`, axis + zeroY + zeroX + `<path d="${d}" fill="none" stroke="${PALETTE[1]}" stroke-width="2.5" stroke-linejoin="round"/>` + labelText(PAD, H - 8, xmin.toFixed(1)) + labelText(W - 24, H - 8, xmax.toFixed(1)));
}

function algorithmSvg(v, stepIndex = -1) {
  const values = parseNumbers(v.data ?? v.values);
  if (!values.length) return emptySvg(v.title || "Algorithm");
  const steps = sortSteps(values, canonicalAlgorithm(v), v.target);
  const idx = stepIndex < 0 ? steps.length - 1 : Math.min(stepIndex, steps.length - 1);
  const { arr, hi } = steps[idx];
  const rawMax = Math.max(...arr, 0), rawMin = Math.min(...arr, 0);
  const scale = Math.max(Math.abs(rawMax), Math.abs(rawMin)) || 1;
  const vMax = rawMax / scale, vMin = rawMin / scale, vRange = vMax - vMin || 1;
  const iw = W - PAD - 14, ih = H - PAD - 30, step = iw / arr.length;
  const yFor = (value) => 30 + ((vMax - value / scale) / vRange) * ih;
  const zero = vMin < 0 ? `<line x1="${PAD}" y1="${yFor(0).toFixed(1)}" x2="${W - 10}" y2="${yFor(0).toFixed(1)}" stroke="currentColor" opacity=".45"/>` : "";
  const body = axis + zero + arr.map((value, i) => {
    const top = Math.min(yFor(value), yFor(0)), h = Math.abs(yFor(0) - yFor(value));
    return `<rect x="${(PAD + step * i + 3).toFixed(1)}" y="${top.toFixed(1)}" width="${Math.max(step - 6, 4).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${hi.includes(i) ? PALETTE[4] : PALETTE[0]}" opacity=".9"/>` + labelText(PAD + step * (i + 0.5), H - PAD + 15, fmtNum(value));
  }).join("") + labelText(160, 18, `${canonicalAlgorithm(v)}${Number.isFinite(numToken(v.target)) && canonicalAlgorithm(v).includes("search") ? ` target ${String(v.target).trim()}` : ""} · step ${idx} / ${steps.length - 1}`);
  return svgWrap(`${v.title}: ${arr.join(", ")}`, body);
}

function heatmapSvg(v) {
  const rows = parseHeatmap(v.data);
  if (!rows.length) return emptySvg(v.title || "Heatmap");
  const max = Math.max(...rows.flatMap((r) => r.cells.map(Math.abs)), 1);
  let body = "";
  if (rows.every((r) => r.cells.length === 1)) {
    const cw = Math.min(52, (W - 24) / rows.length);
    rows.forEach((row, i) => {
      const x = 12 + i * cw, cell = row.cells[0];
      body += `<rect x="${x.toFixed(1)}" y="52" width="${(cw - 5).toFixed(1)}" height="56" rx="6" fill="${cell < 0 ? PALETTE[4] : PALETTE[0]}" opacity="${(0.14 + 0.82 * (Math.abs(cell) / max)).toFixed(2)}"><title>${esc(row.label)}: ${cell}${esc(v.unit ? ` ${v.unit}` : "")}</title></rect>`;
      body += `<text x="${(x + cw / 2 - 2).toFixed(1)}" y="84" text-anchor="middle" font-size="13" font-weight="650" fill="currentColor">${fmtNum(cell)}</text>`;
      body += labelText(x + cw / 2 - 2, 128, row.label);
    });
    if (v.unit) body += labelText(160, 152, v.unit);
    return svgWrap(`${v.title} heatmap: ${rows.map((r) => `${r.label} ${r.cells[0]}`).join(", ")}`, body);
  }
  const cols = Math.max(...rows.map((r) => r.cells.length));
  const cw = Math.min(44, (W - 76) / cols), ch = Math.min(34, (H - 30) / rows.length);
  rows.forEach((row, r) => {
    body += labelText(62, 34 + r * ch + ch / 2, row.label, "end");
    row.cells.forEach((cell, c) => {
      body += `<rect x="${(70 + c * cw).toFixed(1)}" y="${(26 + r * ch).toFixed(1)}" width="${(cw - 4).toFixed(1)}" height="${(ch - 4).toFixed(1)}" rx="4" fill="${cell < 0 ? PALETTE[4] : PALETTE[0]}" opacity="${(0.14 + 0.82 * (Math.abs(cell) / max)).toFixed(2)}"><title>${esc(row.label)}: ${cell}</title></rect>`;
      body += `<text x="${(70 + c * cw + cw / 2 - 2).toFixed(1)}" y="${(26 + r * ch + ch / 2 + 1).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor">${fmtNum(cell)}</text>`;
    });
  });
  return svgWrap(`${v.title} heatmap`, body);
}

function treeSvg(v) {
  const { tree } = parseTree(v.children ?? v.data);
  if (!tree.length) return emptySvg(v.title || "Tree");
  const levels = [];
  let frontier = tree.slice(0, 10);
  while (frontier.length && levels.length < 5) {
    levels.push(frontier);
    frontier = frontier.flatMap((n) => n.children).slice(0, 10);
  }
  const pos = new Map();
  levels.forEach((level, li) => level.forEach((node, i) => pos.set(node, [((i + 1) * W) / (level.length + 1), 30 + li * ((H - 52) / Math.max(levels.length - 1, 1)) ])));
  let body = "";
  for (const level of levels) for (const node of level) for (const kid of node.children) {
    if (!pos.has(node) || !pos.has(kid)) continue;
    const [x1, y1] = pos.get(node), [x2, y2] = pos.get(kid);
    body += `<path d="M${x1.toFixed(1)} ${(y1 + 11).toFixed(1)} C ${x1.toFixed(1)} ${(y1 + 26).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - 26).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - 11).toFixed(1)}" fill="none" stroke="currentColor" opacity=".4"/>`;
  }
  body += [...pos.entries()].map(([node, [x, y]], i) =>
    `<rect x="${(x - 34).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="68" height="22" rx="11" fill="${PALETTE[i % 8]}" opacity=".88"/><text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="650" fill="#0b1512">${esc(node.name.slice(0, 11))}</text>`).join("");
  return svgWrap(`${v.title} tree`, body);
}

function statsSvg(v) {
  const pairs = parsePairs(v.data).slice(0, 4);
  if (!pairs.length) return emptySvg(v.title || "Stats");
  const step = W / pairs.length;
  const body = pairs.map((p, i) => {
    const text = `${fmtNum(p.value)}${v.unit ?? ""}`;
    const size = Math.max(11, Math.min(30, Math.floor(step / Math.max(text.length * 0.62, 1))));
    return `<text x="${(step * (i + 0.5)).toFixed(1)}" y="88" text-anchor="middle" font-size="${size}" font-weight="750" fill="${PALETTE[i % 8]}">${esc(text)}</text>` + labelText(step * (i + 0.5), 114, p.label.slice(0, 16)); })
    .join("");
  return svgWrap(`${v.title}: ${pairs.map((p) => `${p.label} ${p.value}`).join(", ")}`, body);
}

function compareSvg(v) {
  const before = validExternalUrl(v.before), after = validExternalUrl(v.after);
  if (before && after) {
    const bl = v.beforeLabel ?? v.left ?? "Before", al = v.afterLabel ?? v.right ?? "After";
    const host = (u) => { try { const x = new URL(u); return `${x.hostname}${x.pathname}`.slice(0, 24); } catch { return u.slice(0, 24); } };
    const body = `<rect x="14" y="22" width="146" height="122" rx="10" fill="${PALETTE[3]}" opacity=".32"/>`
      + `<rect x="160" y="22" width="146" height="122" rx="10" fill="${PALETTE[0]}" opacity=".32"/>`
      + `<line x1="160" y1="22" x2="160" y2="144" stroke="currentColor" stroke-width="2.5"/>`
      + `<circle cx="160" cy="83" r="13" fill="currentColor"/><text x="160" y="88" text-anchor="middle" font-size="12" fill="var(--viz-bg,#fff)">⇔</text>`
      + labelText(87, 44, bl) + labelText(233, 44, al)
      + labelText(87, 132, host(before)) + labelText(233, 132, host(after))
      + labelText(160, 166, "Before / after slider — images load in the MDX page");
    return svgWrap(`${v.title}: ${bl} (${before}) vs ${al} (${after})`, body);
  }
  const rows = parseCompare(v.data);
  if (!rows.length) return emptySvg(v.title || "Compare");
  const left = v.beforeLabel ?? v.left ?? "Left", right = v.afterLabel ?? v.right ?? "Right";
  const max = Math.max(...rows.flatMap((r) => [Math.abs(r.left), Math.abs(r.right)]), 1);
  const rh = Math.min(38, (H - 44) / rows.length);
  let body = `<rect x="96" y="10" width="10" height="10" rx="2" fill="${PALETTE[3]}"/>` + labelText(112, 19, left, "start")
    + `<rect x="176" y="10" width="10" height="10" rx="2" fill="${PALETTE[0]}"/>` + labelText(192, 19, right, "start");
  const zeroX = 200, maxW = 96;
  body += `<line x1="${zeroX}" y1="26" x2="${zeroX}" y2="${(34 + rows.length * rh).toFixed(1)}" stroke="currentColor" opacity=".4"/>`;
  rows.forEach((row, i) => {
    const y = 34 + i * rh;
    body += labelText(88, y + rh / 2, row.label.slice(0, 14), "end");
    // Signed: negatives grow left of the zero line, never as positives.
    const bar = (value, yy, fill, name) => {
      const w = (Math.abs(value) / max) * maxW;
      const x = value < 0 ? zeroX - w : zeroX;
      return `<rect x="${x.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${(rh / 2 - 3).toFixed(1)}" rx="3" fill="${fill}" opacity=".9"><title>${esc(name)}: ${value}</title></rect>`;
    };
    body += bar(row.left, y, PALETTE[3], left);
    body += bar(row.right, y + rh / 2, PALETTE[0], right);
  });
  return svgWrap(`${v.title}: ${left} vs ${right}`, body);
}

function playgroundSvg(v) {
  const lines = String(v.code ?? v.children ?? "").split("\n").slice(0, 7);
  const body = `<rect x="14" y="14" width="292" height="152" rx="12" fill="currentColor" opacity=".07"/>`
    + `<circle cx="34" cy="34" r="5" fill="${PALETTE[4]}"/><circle cx="52" cy="34" r="5" fill="${PALETTE[2]}"/><circle cx="70" cy="34" r="5" fill="${PALETTE[0]}"/>`
    + labelText(286, 38, v.lang || "js", "end")
    + lines.map((line, i) => `<text x="28" y="${64 + i * 16}" font-size="11" font-family="ui-monospace,monospace" fill="currentColor" opacity=".85">${esc(line.slice(0, 42))}</text>`).join("");
  return svgWrap(`${v.title} playground (${v.lang || "js"})`, body);
}

export function renderSvg(id, v = {}, stepIndex = -1) {
  v = asValues(id, v);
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
  v = asValues(id, v);
  switch (id) {
    case "chart": case "stats": return parsePairs(v.data).map((p) => `${p.label}: ${p.value}`).join(", ");
    case "graph": { const g = parseGraph(v.nodes, v.edges); return `Nodes ${g.names.join(", ")}; edges ${g.links.map((l) => `${l.a}${l.directed ? "->" : "-"}${l.b}`).join(", ")}`; }
    case "function-plot": { const [xmin, xmax] = plotRange(v); return `f(x) = ${v.expr ?? ""} from ${xmin} to ${xmax}`; }
    case "algorithm": return `${canonicalAlgorithm(v)}: ${parseNumbers(v.data ?? v.values).join(", ")}${Number.isFinite(numToken(v.target)) ? ` (target ${String(v.target).trim()})` : ""}`;
    case "playground": return `${["js", "html", "css"].includes(v.lang) ? v.lang : "js"} snippet, ${String(v.code ?? v.children ?? "").split("\n").length} lines`;
    case "heatmap": return parseHeatmap(v.data).map((r) => `${r.label}: ${r.cells.join(", ")}`).join("; ") + (v.unit ? ` ${v.unit}` : "");
    case "tree": return String(v.children ?? (v.data ? treeToLines(v.data) : "")).replace(/\n/g, " · ");
    case "compare": return v.before || v.after
      ? `${v.beforeLabel ?? v.left ?? "Before"}: ${v.before ?? ""} vs ${v.afterLabel ?? v.right ?? "After"}: ${v.after ?? ""}`
      : parseCompare(v.data).map((r) => `${r.label} ${v.beforeLabel ?? v.left ?? "Left"} ${r.left} vs ${v.afterLabel ?? v.right ?? "Right"} ${r.right}`).join(", ");
    default: return "";
  }
}
