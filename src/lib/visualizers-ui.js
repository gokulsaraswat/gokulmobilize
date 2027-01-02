/** Vanilla visualizers gallery (G Mobilize page + GSpace tool): 9 canonical
 * MDX previews + curated external visualizers. Lazy: external embeds and
 * playground runs load only on tap. Sample data labelled SAMPLE, editable;
 * hide/show, order and curated-list edits persist per device. */
import {
  ALGORITHMS, CHART_TYPES, VIZ_CATEGORIES, allExternal, dataSummary, externalSnippet,
  filterVisualizers, normalizeVizSettings, orderedVisualizers, parseNumbers, renderSvg,
  searchExternal, snippetFor, sortSteps, validExternalUrl, valuesFor,
} from "./visualizers.js";

const CSS = `
.viz{min-width:0;--viz-bg:var(--background,#fff)}
.viz *{box-sizing:border-box}
.viz-bar{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}
.viz-chips{display:flex;gap:.25rem;overflow-x:auto;flex:1 1 12rem;min-width:0;padding-bottom:.25rem;scrollbar-width:none}
.viz-chips::-webkit-scrollbar{display:none}
.viz button,.viz select,.viz input[type=search],.viz input[type=text],.viz input[type=url]{min-height:44px;border-radius:999px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;padding:0 1rem;font:inherit}
.viz button{cursor:pointer;font-weight:550;white-space:nowrap}
.viz button[aria-pressed=true]{background:#22c55e;color:#0b1512;border-color:transparent}
.viz button:focus-visible,.viz a:focus-visible,.viz input:focus-visible,.viz select:focus-visible,.viz summary:focus-visible{outline:2px solid #22c55e;outline-offset:2px}
.viz-search{flex:0 1 14rem;min-width:9rem}
.viz-msg{min-height:1.25rem;font-size:.875rem;opacity:.75;margin:.5rem 0 0}
.viz-grid{display:grid;gap:1.25rem;grid-template-columns:1fr;margin-top:.5rem}
@media(min-width:640px){.viz-grid{grid-template-columns:1fr 1fr}}
.viz-card{min-width:0;border-top:1px solid color-mix(in srgb,currentColor 16%,transparent);padding-top:1rem}
.viz-card h3{margin:0;font-size:1rem;display:flex;gap:.5rem;align-items:center;min-width:0}
.viz-card h3 span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
.viz-sample{font-size:.7rem;font-weight:700;letter-spacing:.04em;border-radius:999px;padding:.15rem .5rem;background:color-mix(in srgb,#22c55e 25%,transparent)}
.viz-blurb,.viz-summary{font-size:.875rem;opacity:.75;margin:.25rem 0}
.viz-summary{font-size:.75rem;overflow-wrap:anywhere}
.viz-actions{display:flex;flex-wrap:wrap;gap:.375rem;margin-top:.5rem}
.viz-actions a{display:inline-flex;align-items:center;min-height:44px;border-radius:999px;padding:0 1rem;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;text-decoration:none;font-weight:550}
.viz-edit{display:grid;gap:.5rem;margin-top:.75rem}
.viz-edit label{display:grid;gap:.25rem;font-size:.875rem}
.viz-edit textarea{min-height:44px;border-radius:1rem;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;padding:.75rem 1rem;font:inherit}
.viz-edit pre{overflow-x:auto;border-radius:1rem;background:color-mix(in srgb,currentColor 7%,transparent);padding:.75rem;font-size:.75rem;margin:0}
.viz-step{display:flex;align-items:center;gap:.75rem;min-height:44px;font-size:.875rem}
.viz-step input{flex:1;min-width:0;min-height:44px}
.viz-frame{width:100%;height:min(70dvh,560px);border:0;border-radius:1rem;background:color-mix(in srgb,currentColor 6%,transparent);margin-top:.75rem}
.viz-run{height:9rem}
.viz-ext{margin-top:2rem;border-top:1px solid color-mix(in srgb,currentColor 16%,transparent);padding-top:1.25rem;min-width:0}
.viz-ext-row{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem}
.viz-ext-row select{flex:1 1 12rem;min-width:0}
.viz details{margin-top:1.25rem}
.viz summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:550}
@media(prefers-reduced-motion:reduce){.viz *{transition:none!important;animation:none!important}}
`;

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};
const btn = (label, onClick) => {
  const b = el("button", "", label);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
};

export function mountVisualizers(root, { storageKey, onSave = null, saveLabel = "Save to scratchpad" } = {}) {
  if (!root || root.dataset.vizMounted) return;
  root.dataset.vizMounted = "1";
  if (!document.getElementById("viz-style")) {
    const style = el("style"); style.id = "viz-style"; style.textContent = CSS; document.head.append(style);
  }
  let settings = normalizeVizSettings(null);
  try { settings = normalizeVizSettings(localStorage.getItem(storageKey)); } catch { /* optional */ }
  let query = "", category = "all", showHidden = false, editing = "", extQuery = "", extId = "desmos", embedId = "";
  let customName = "", customUrl = "", customEmbed = false, customOpen = false;
  const steps = {}, running = new Map();

  root.classList.add("viz");
  const bar = el("div", "viz-bar");
  const chips = el("div", "viz-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "Filter visualizers");
  const search = el("input", "viz-search"); search.type = "search"; search.placeholder = "Search visualizers…";
  search.setAttribute("aria-label", "Search visualizers");
  const hiddenBtn = btn("", () => { showHidden = !showHidden; render(); });
  bar.append(chips, search, hiddenBtn);
  const msg = el("p", "viz-msg"); msg.setAttribute("role", "status");
  const grid = el("div", "viz-grid");
  const extSection = el("section", "viz-ext");
  root.append(bar, msg, grid, extSection);
  search.addEventListener("input", () => { query = search.value; renderGrid(); });

  const say = (text) => { msg.textContent = text; };
  const persist = (next, note, scope = "both") => {
    settings = normalizeVizSettings(next);
    try { localStorage.setItem(storageKey, JSON.stringify(settings)); if (note) say(note); }
    catch { say("Shown here, but this browser refused to save (storage full/blocked)."); }
    // Scope the re-render: rebuilding the external section reloads a live
    // embed and wipes the add-my-own form for a card-only change (and vv).
    if (scope === "grid") renderGrid();
    else if (scope === "ext") { renderChips(); renderExternal(); }
    else render();
  };
  const copy = async (text, note) => {
    try { await navigator.clipboard.writeText(text); say(note); }
    catch { say("Copy blocked by the browser — open Edit and select the snippet manually."); }
  };
  const pageUrl = () => location.href.split("#")[0];

  function renderChips() {
    chips.replaceChildren(...VIZ_CATEGORIES.map((c) => {
      const b = btn(c === "all" ? "All" : c[0].toUpperCase() + c.slice(1), () => { category = c; renderGrid(); });
      b.setAttribute("aria-pressed", String(category === c));
      return b;
    }));
    hiddenBtn.textContent = showHidden ? "Hide hidden" : `Hidden (${settings.hidden.length + settings.hiddenExternal.length})`;
    hiddenBtn.setAttribute("aria-pressed", String(showHidden));
  }

  function card(def) {
    // Mutable: edit updates v so Copy/Run actions never use stale values.
    let v = valuesFor(def, settings);
    const hidden = settings.hidden.includes(def.id);
    const section = el("section", "viz-card"); section.id = `viz-${def.id}`;
    const head = el("h3");
    head.append(el("span", "", `${def.name} · ${v.title}`), el("span", "viz-sample", "SAMPLE"));
    if (hidden) head.append(el("span", "viz-sample", "Hidden"));
    const preview = el("div");
    preview.innerHTML = renderSvg(def.id, v, steps[def.id] ?? -1);
    section.append(head, el("p", "viz-blurb", def.blurb), preview, el("p", "viz-summary", dataSummary(def.id, v)));

    if (def.id === "algorithm") {
      const total = sortSteps(parseNumbers(v.data ?? v.values), v.type ?? v.algorithm, v.target).length - 1;
      if (total > 0) {
        const row = el("label", "viz-step", "Step");
        const range = el("input"); range.type = "range"; range.min = "0"; range.max = String(total);
        range.value = String(steps[def.id] ?? total); range.setAttribute("aria-label", "Algorithm step");
        const count = el("span", "", `${range.value}/${total}`);
        range.addEventListener("input", () => {
          steps[def.id] = Number(range.value); count.textContent = `${range.value}/${total}`;
          preview.innerHTML = renderSvg(def.id, v, steps[def.id]);
        });
        row.append(range, count); section.append(row);
      }
    }
    if (def.id === "playground" && running.has(def.id)) {
      const frame = el("iframe", "viz-frame viz-run");
      frame.title = `${v.title} output`; frame.setAttribute("sandbox", "allow-scripts");
      const snap = running.get(def.id);
      frame.srcdoc = snap.lang === "html" ? snap.code
        : snap.lang === "css" ? `<style>${snap.code.replace(/<\/style/gi, "<\\/style")}</style><body><h1>Heading</h1><p>Sample text for your CSS.</p><button>Button</button></body>`
        : `<body style="font:14px ui-monospace,monospace;padding:12px"><pre id=o></pre><script>const o=document.getElementById('o');console.log=(...a)=>o.textContent+=a.join(' ')+'\\n';try{${snap.code.replace(/<\/script/gi, "<\\/script")}}catch(e){o.textContent+=e.message}<\/script></body>`;
      section.append(frame);
    }

    const actions = el("div", "viz-actions");
    actions.append(
      btn("Copy MDX", () => copy(snippetFor(def.id, v), `${def.name} MDX snippet copied.`)),
      btn("Copy embed", () => copy(`<iframe src="${pageUrl()}#viz-${def.id}" title="${String(v.title ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}" loading="lazy" style="width:100%;aspect-ratio:16/9;border:0"></iframe>`, "Embed code copied.")),
      btn("Copy link", () => copy(`${pageUrl()}#viz-${def.id}`, "Link copied.")),
    );
    if (onSave) actions.append(btn(saveLabel, () => { onSave(snippetFor(def.id, v)); say(`${def.name} snippet saved.`); }));
    if (def.id === "playground") actions.append(btn(running.has(def.id) ? "Stop" : "Run", () => {
      // Snapshot on tap: editing code never re-runs it; html/css render as themselves.
      if (running.has(def.id)) running.delete(def.id);
      else running.set(def.id, { lang: ["js", "html", "css"].includes(v.lang) ? v.lang : "js", code: String(v.code ?? v.children ?? "") });
      renderGrid();
    }));
    const editBtn = btn("Edit", () => { editing = editing === def.id ? "" : def.id; renderGrid(); });
    editBtn.setAttribute("aria-expanded", String(editing === def.id));
    actions.append(editBtn, btn(hidden ? "Show" : "Hide", () => persist(
      { ...settings, hidden: hidden ? settings.hidden.filter((h) => h !== def.id) : [...settings.hidden, def.id] },
      hidden ? `${def.name} shown.` : `${def.name} hidden — Hidden button brings it back.`, "grid")));
    section.append(actions);

    if (editing === def.id) {
      const form = el("div", "viz-edit");
      const setValue = (key, value) => {
        settings = normalizeVizSettings({ ...settings, overrides: { ...settings.overrides, [def.id]: { ...settings.overrides[def.id], [key]: value } } });
        try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* shown anyway */ }
        const next = valuesFor(def, settings); v = next;
        preview.innerHTML = renderSvg(def.id, next, steps[def.id] ?? -1);
        head.firstChild.textContent = `${def.name} · ${next.title}`;
        form.querySelector("pre").textContent = snippetFor(def.id, next);
        const summary = section.querySelector(".viz-summary");
        if (summary) summary.textContent = dataSummary(def.id, next);
        const range = section.querySelector(".viz-step input");
        if (range && def.id === "algorithm") {
          const total = sortSteps(parseNumbers(next.data ?? next.values), next.type ?? next.algorithm, next.target).length - 1;
          range.max = String(Math.max(total, 0));
          if (Number(range.value) > total) { range.value = String(Math.max(total, 0)); steps[def.id] = Number(range.value); }
          const count = range.parentElement?.querySelector("span");
          if (count) count.textContent = `${range.value}/${Math.max(total, 0)}`;
        }
      };
      const selectField = (label, key, options) => {
        const wrap = el("label", "", label);
        const select = el("select"); select.setAttribute("aria-label", label);
        for (const option of options) { const o = el("option", "", option); o.value = option; select.append(o); }
        select.value = v[key]; select.addEventListener("change", () => setValue(key, select.value));
        wrap.append(select); return wrap;
      };
      if (def.id === "chart") form.append(selectField("Chart type", "type", CHART_TYPES));
      if (def.id === "algorithm") form.append(selectField("Algorithm", "type", ALGORITHMS));
      for (const [key, label] of def.fields) {
        const wrap = el("label", "", label);
        const input = key === "code" || key === "children" ? el("textarea") : el("input");
        if (key !== "code" && key !== "children") input.type = "text";
        if (key === "code" || key === "children") input.rows = 4;
        input.value = v[key] ?? "";
        input.addEventListener("input", () => setValue(key, input.value));
        wrap.append(input); form.append(wrap);
      }
      form.append(el("pre", "", snippetFor(def.id, v)));
      const move = (dir) => {
        const order = orderedVisualizers(settings).map((d) => d.id);
        const i = order.indexOf(def.id), j = i + dir;
        if (j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
        persist({ ...settings, order }, "Order saved on this device.", "grid");
      };
      const row = el("div", "viz-actions");
      row.append(btn("Move earlier", () => move(-1)), btn("Move later", () => move(1)),
        btn("Reset sample", () => {
          const overrides = { ...settings.overrides }; delete overrides[def.id];
          persist({ ...settings, overrides }, "Sample restored.", "grid");
        }));
      form.append(row);
      section.append(form);
    }
    return section;
  }

  function renderGrid() {
    renderChips();
    if (category === "external") { grid.replaceChildren(); return; }
    const allowed = new Set(filterVisualizers(query, category).map((d) => d.id));
    const defs = orderedVisualizers(settings).filter((d) => allowed.has(d.id) && (showHidden || !settings.hidden.includes(d.id)));
    grid.replaceChildren(...(defs.length ? defs.map(card) : [el("p", "viz-blurb", "No visualizers match — clear search or show hidden.")]));
  }

  function renderExternal() {
    const items = searchExternal(allExternal(settings), extQuery)
      .filter((item) => showHidden || !settings.hiddenExternal.includes(item.id));
    const selected = items.find((i) => i.id === extId) ?? items[0];
    const title = el("h3", "", "External visualizers");
    const blurb = el("p", "viz-blurb", "Curated tools. Embed loads in place on tap where the site allows it; otherwise the website opens. Nothing loads before you tap.");
    const row = el("div", "viz-ext-row");
    const extSearch = el("input", "viz-search"); extSearch.type = "search"; extSearch.value = extQuery;
    extSearch.placeholder = "Search Desmos, GeoGebra…"; extSearch.setAttribute("aria-label", "Search external visualizers");
    extSearch.addEventListener("input", () => { extQuery = extSearch.value; renderExternal(); });
    const select = el("select"); select.setAttribute("aria-label", "Choose external visualizer");
    for (const item of items) {
      const o = el("option", "", `${item.name} · ${item.category}${settings.hiddenExternal.includes(item.id) ? " (hidden)" : ""}`);
      o.value = item.id; select.append(o);
    }
    if (selected) select.value = selected.id;
    select.addEventListener("change", () => { extId = select.value; embedId = ""; renderExternal(); });
    row.append(extSearch, select);
    const hadFocus = document.activeElement?.getAttribute?.("aria-label") === "Search external visualizers";
    extSection.replaceChildren(title, blurb, row);
    // Keep search focus + caret across re-render.
    if (hadFocus) {
      extSearch.focus(); extSearch.setSelectionRange(extSearch.value.length, extSearch.value.length);
    }
    if (!selected) { extSection.append(el("p", "viz-blurb", "No external visualizers match — clear search or show hidden.")); return; }

    extSection.append(el("p", "", `${selected.name} · ${selected.blurb}`));
    const actions = el("div", "viz-actions");
    if (selected.embed) {
      const embedBtn = btn(embedId === selected.id ? "Close embed" : "Embed here", () => {
        embedId = embedId === selected.id ? "" : selected.id; renderExternal();
      });
      embedBtn.setAttribute("aria-expanded", String(embedId === selected.id));
      actions.append(embedBtn);
    }
    const open = el("a", "", "Open website");
    open.href = selected.url; open.target = "_blank"; open.rel = "noreferrer";
    actions.append(open,
      btn("Copy MDX", () => copy(externalSnippet(selected), `${selected.name} MDX snippet copied.`)),
      btn("Copy link", () => copy(selected.url, "Link copied.")));
    if (onSave) actions.append(btn(saveLabel, () => { onSave(externalSnippet(selected)); say(`${selected.name} snippet saved.`); }));
    const isHidden = settings.hiddenExternal.includes(selected.id);
    actions.append(btn(isHidden ? "Show" : "Hide", () => persist(
      { ...settings, hiddenExternal: isHidden ? settings.hiddenExternal.filter((h) => h !== selected.id) : [...settings.hiddenExternal, selected.id] },
      isHidden ? `${selected.name} shown.` : `${selected.name} hidden — Hidden button brings it back.`, "ext")));
    if (selected.custom) actions.append(btn("Delete mine", () => persist(
      { ...settings, customExternal: settings.customExternal.filter((c) => c.id !== selected.id) },
      `${selected.name} removed from your list.`, "ext")));
    extSection.append(actions);
    if (!selected.embed) extSection.append(el("p", "viz-blurb", "This site opens as a website (no in-place embed offered)."));
    if (selected.embed && embedId === selected.id) {
      const frame = el("iframe", "viz-frame");
      frame.title = `${selected.name} embed`; frame.src = selected.embed; frame.loading = "lazy";
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-forms");
      frame.referrerPolicy = "strict-origin-when-cross-origin"; frame.allow = "fullscreen";
      const fallback = el("p", "viz-blurb", "Blank box? That site blocked embedding here — ");
      const link = el("a", "", "open the website"); link.href = selected.url; link.target = "_blank"; link.rel = "noreferrer";
      fallback.append(link, document.createTextNode(" instead."));
      extSection.append(frame, fallback);
    }

    const details = el("details");
    details.open = customOpen;
    details.addEventListener("toggle", () => { customOpen = details.open; });
    details.append(el("summary", "", "Edit my curated list"));
    const form = el("div", "viz-edit");
    const nameInput = el("input"); nameInput.type = "text"; nameInput.placeholder = "My visualizer"; nameInput.value = customName;
    nameInput.addEventListener("input", () => { customName = nameInput.value; });
    const nameWrap = el("label", "", "Name"); nameWrap.append(nameInput);
    const urlInput = el("input"); urlInput.type = "url"; urlInput.placeholder = "https://example.com/tool"; urlInput.inputMode = "url"; urlInput.value = customUrl;
    urlInput.addEventListener("input", () => { customUrl = urlInput.value; });
    const urlWrap = el("label", "", "https link"); urlWrap.append(urlInput);
    const embedCheck = el("input"); embedCheck.type = "checkbox"; embedCheck.style.width = "20px"; embedCheck.style.height = "20px"; embedCheck.checked = customEmbed;
    embedCheck.addEventListener("change", () => { customEmbed = embedCheck.checked; });
    const checkWrap = el("label", "viz-step"); checkWrap.append(embedCheck, document.createTextNode("Try embedding it here (website fallback stays)"));
    form.append(nameWrap, urlWrap, checkWrap, btn("Add", () => {
      const url = validExternalUrl(urlInput.value);
      if (!nameInput.value.trim() || !url) { say("Give the visualizer a name and an https:// link. Nothing saved."); return; }
      const addedName = nameInput.value.trim();
      customName = ""; customUrl = ""; customEmbed = false;
      persist({ ...settings, customExternal: [...settings.customExternal, {
        id: `custom-${Date.now()}`, name: addedName, category: "external",
        blurb: "Your saved visualizer.", url, embed: embedCheck.checked ? url : null, custom: true,
      }] }, `${addedName} added to your list.`, "ext");
    }), el("p", "viz-blurb", "Hide/show any curated tool above; your additions and choices save on this device."));
    details.append(form);
    extSection.append(details);
  }

  function render() { renderGrid(); renderExternal(); }
  window.addEventListener("storage", (e) => {
    if (e.key !== storageKey) return;
    settings = normalizeVizSettings(e.newValue);
    const active = document.activeElement;
    if (root.contains(active) && /INPUT|TEXTAREA|SELECT/.test(active.tagName)) return; // keep typing; next render uses new settings
    render();
  });
  render();
}
