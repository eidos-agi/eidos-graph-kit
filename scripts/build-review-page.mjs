import { mkdir, writeFile } from "node:fs/promises";
import { layoutGraph, renderSvg } from "../dist/src/index.js";

const icons = {
  railway: "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3QgeD0iMyIgeT0iNCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjE2IiByeD0iNCIgZmlsbD0iIzE3MjAxYiIvPjxwYXRoIGQ9Ik03IDhoMTBNNyAxMmgxME03IDE2aDciIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
  supabase: "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZyI+PHBhdGggZD0iTTEzIDN2OGg3TDEwIDIxdi04SDRMMTMgM3oiIGZpbGw9IiMyNDkzNjEiLz48L3N2Zz4=",
  greenmark: "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZyI+PHBhdGggZD0iTTIwIDRDMTAgNCA1IDEwIDUgMTljNyAwIDE0LTUgMTUtMTV6IiBmaWxsPSIjNmE5ZjQ1Ii8+PHBhdGggZD0iTTcgMTdjNS00IDctOSA5LTExIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBmaWxsPSJub25lIi8+PC9zdmc+",
  source: "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZyI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOSIgZmlsbD0iIzZhOWY0NSIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjMiIGZpbGw9IiNmZmYiLz48L3N2Zz4=",
  transform: "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZyI+PHBhdGggZD0iTTQgN2gxMm00IDAtMy0zIDMgMy0zIDNNMjAgMTdIOG0tNCAwIDMtMy0zIDMgMyAzIiBzdHJva2U9IiM2NDc0OGIiIHN0cm9rZS13aWR0aD0iMiIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
  publish: "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZyI+PHBhdGggZD0iTTEyIDN2MTJtMC0xMiA0IDRtLTQtNC00IDRtLTQgMTBoMTYiIHN0cm9rZT0iI2E3NjAxMSIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
};

const cases = [
  {
    id: "daemon",
    label: "Data Daemon",
    note: "Real-ish Greenmark flow: many sources, metadata side path, publish to QA and Cerebro.",
    graph: {
      sections: [
        { id: "sources", title: "Source systems", iconDataUrl: icons.greenmark },
        { id: "railway", title: "Railway", iconDataUrl: icons.railway },
        { id: "supabase", title: "Supabase", iconDataUrl: icons.supabase },
        { id: "apps", title: "Apps", iconDataUrl: icons.greenmark },
      ],
      nodes: [
        { id: "fleetio", title: "Fleetio", subtitle: "fleet source", iconDataUrl: icons.source, kind: "source", layer: "source", section: "sources" },
        { id: "sage", title: "Sage", subtitle: "finance source", iconDataUrl: icons.source, kind: "source", layer: "source", section: "sources" },
        { id: "hubspot", title: "HubSpot", subtitle: "sales source", iconDataUrl: icons.source, kind: "source", layer: "source", section: "sources" },
        { id: "dagster", title: "data-daemon-v5", subtitle: "Dagster runtime", iconDataUrl: icons.railway, kind: "runtime", layer: "runtime", section: "railway" },
        { id: "ops", title: "ops-postgres", subtitle: "run metadata", iconDataUrl: icons.railway, kind: "warehouse", layer: "meta", section: "railway" },
        { id: "bronze", title: "bronze", subtitle: "raw dlt loads", iconDataUrl: icons.supabase, kind: "warehouse", layer: "bronze", section: "supabase" },
        { id: "dbt", title: "dbt", subtitle: "transforms", iconDataUrl: icons.transform, kind: "transform", layer: "transform", section: "railway" },
        { id: "silver", title: "silver", subtitle: "clean models", iconDataUrl: icons.supabase, kind: "warehouse", layer: "silver", section: "supabase" },
        { id: "publish", title: "publish", subtitle: "scorecard asset", iconDataUrl: icons.publish, kind: "publish", layer: "publish", section: "railway" },
        { id: "gold", title: "gold", subtitle: "Supabase", iconDataUrl: icons.supabase, kind: "warehouse", layer: "serve", section: "supabase" },
        { id: "cerebro", title: "Cerebro", subtitle: "business app", iconDataUrl: icons.greenmark, kind: "app", layer: "app", section: "apps" },
        { id: "qa", title: "QA", subtitle: "operator proof", iconDataUrl: icons.greenmark, kind: "app", layer: "app", section: "apps" },
      ],
      edges: [
        { from: "fleetio", to: "dagster" },
        { from: "sage", to: "dagster" },
        { from: "hubspot", to: "dagster" },
        { from: "dagster", to: "ops" },
        { from: "dagster", to: "bronze" },
        { from: "bronze", to: "dbt" },
        { from: "dbt", to: "silver" },
        { from: "silver", to: "publish" },
        { from: "publish", to: "gold" },
        { from: "gold", to: "cerebro" },
        { from: "ops", to: "qa" },
        { from: "publish", to: "qa" },
      ],
    },
    options: { mode: "pipeline", width: 1120, height: 380 },
  },
  {
    id: "hub",
    label: "Hub Spokes",
    note: "Basic central app with satellites. This should be graceful; if not, the library is too primitive.",
    graph: {
      nodes: [
        { id: "hub", title: "Cerebro", subtitle: "central hub", kind: "app", layer: "hub" },
        { id: "qa", title: "QA", subtitle: "operator site", kind: "app", layer: "spoke" },
        { id: "mcp", title: "MCP", subtitle: "AI access", kind: "service", layer: "spoke" },
        { id: "db", title: "Supabase", subtitle: "auth + data", kind: "warehouse", layer: "spoke" },
        { id: "railway", title: "Railway", subtitle: "runtime", kind: "runtime", layer: "spoke" },
      ],
      edges: [
        { from: "hub", to: "qa" },
        { from: "hub", to: "mcp" },
        { from: "hub", to: "db" },
        { from: "hub", to: "railway" },
      ],
    },
    options: { mode: "hubSpoke", hubId: "hub", width: 900, height: 380 },
  },
  {
    id: "diamond",
    label: "Diamond",
    note: "Split, parallel work, merge. Edges should not feel like spaghetti.",
    graph: {
      nodes: [
        { id: "input", title: "Input", subtitle: "event", kind: "source", layer: "one" },
        { id: "validate", title: "Validate", subtitle: "checks", kind: "transform", layer: "two" },
        { id: "enrich", title: "Enrich", subtitle: "metadata", kind: "transform", layer: "two" },
        { id: "score", title: "Score", subtitle: "rules", kind: "transform", layer: "two" },
        { id: "merge", title: "Merge", subtitle: "record", kind: "publish", layer: "three" },
        { id: "out", title: "Output", subtitle: "table", kind: "warehouse", layer: "four" },
      ],
      edges: [
        { from: "input", to: "validate" },
        { from: "input", to: "enrich" },
        { from: "input", to: "score" },
        { from: "validate", to: "merge" },
        { from: "enrich", to: "merge" },
        { from: "score", to: "merge" },
        { from: "merge", to: "out" },
      ],
    },
    options: { mode: "pipeline", width: 900, height: 340 },
  },
  {
    id: "crowded",
    label: "Crowded",
    note: "Lots of sources into one runtime. This exposes text collisions and edge bundling problems.",
    graph: {
      nodes: [
        ...["HubSpot", "Sage", "Fleetio", "Navusoft", "Paylocity", "Samba", "WAM", "3rd Eye"].map((title) => ({
          id: title.toLowerCase().replaceAll(" ", "-"),
          title,
          subtitle: "source",
          kind: "source",
          layer: "source",
        })),
        { id: "runtime", title: "Runtime", subtitle: "collector", kind: "runtime", layer: "runtime" },
        { id: "warehouse", title: "Warehouse", subtitle: "bronze", kind: "warehouse", layer: "warehouse" },
      ],
      edges: [
        ...["hubspot", "sage", "fleetio", "navusoft", "paylocity", "samba", "wam", "3rd-eye"].map((from) => ({ from, to: "runtime" })),
        { from: "runtime", to: "warehouse" },
      ],
    },
    options: { mode: "fanIn", width: 900, height: 520 },
  },
  {
    id: "bad",
    label: "Bad Input",
    note: "Cycle plus missing edge target. Good libraries expose this clearly instead of silently lying.",
    graph: {
      nodes: [
        { id: "a", title: "A", subtitle: "starts", kind: "note", layer: "one" },
        { id: "b", title: "B", subtitle: "cycles", kind: "note", layer: "two" },
        { id: "c", title: "C", subtitle: "returns", kind: "note", layer: "three" },
      ],
      edges: [
        { from: "a", to: "b" },
        { from: "b", to: "c" },
        { from: "c", to: "a" },
        { from: "c", to: "missing" },
      ],
    },
    options: { mode: "pipeline", width: 760, height: 300 },
  },
];

await mkdir(new URL("../demos", import.meta.url), { recursive: true });

const panels = cases.map((item, index) => {
  const layout = layoutGraph(item.graph, item.options);
  const svg = renderSvg(layout, { showLabels: true, classPrefix: `egk-${item.id}` });
  return `
    <section class="panel ${index === 0 ? "active" : ""}" id="${item.id}" data-dropped="${layout.droppedEdges.length}">
      <header>
        <div>
          <p>${item.note}</p>
          <h2>${item.label}</h2>
        </div>
        <dl>
          <div><dt>Nodes</dt><dd>${layout.nodes.length}</dd></div>
          <div><dt>Edges</dt><dd>${layout.edges.length}</dd></div>
          <div><dt>Dropped</dt><dd>${layout.droppedEdges.length}</dd></div>
          <div><dt>Warnings</dt><dd>${layout.diagnostics.length}</dd></div>
          <div><dt>Mode</dt><dd>${item.options.mode}</dd></div>
        </dl>
      </header>
      <div class="graph-frame">${svg}</div>
      ${layout.diagnostics.length ? `<ul class="diagnostics">${layout.diagnostics.map((diagnostic) => `<li data-level="${diagnostic.level}"><b>${diagnostic.code}</b> ${escapeHtml(diagnostic.message)}</li>`).join("")}</ul>` : ""}
      ${layout.droppedEdges.length ? `<pre>${escapeHtml(JSON.stringify(layout.droppedEdges, null, 2))}</pre>` : ""}
    </section>
  `;
}).join("");

const tabs = cases.map((item, index) => `<button class="${index === 0 ? "active" : ""}" data-target="${item.id}">${item.label}</button>`).join("");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Eidos Graph Kit Review</title>
  <style>
    :root { color-scheme: light; --bg:#f7f8f5; --ink:#17201b; --muted:#66736b; --line:#d9dfd7; --green:#1f7a4d; --panel:#fff; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font: 14px/1.4 ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    main { max-width: 1180px; margin: 0 auto; padding: 24px; }
    h1 { font-size: 24px; margin: 0 0 4px; }
    h2 { font-size: 18px; margin: 0; }
    p { color: var(--muted); margin: 0; }
    .tabs { display: flex; gap: 6px; margin: 18px 0; overflow-x: auto; border-bottom: 1px solid var(--line); padding-bottom: 8px; }
    button { border: 1px solid var(--line); background: var(--panel); border-radius: 6px; color: var(--ink); cursor: pointer; font: inherit; padding: 8px 10px; white-space: nowrap; }
    button.active { background: #dde6dc; border-color: #c5d2c4; font-weight: 700; }
    .panel { display: none; }
    .panel.active { display: block; }
    .panel header { align-items: start; display: flex; justify-content: space-between; gap: 16px; margin-bottom: 10px; }
    dl { display: flex; gap: 8px; margin: 0; }
    dl div { background: var(--panel); border: 1px solid var(--line); min-width: 76px; padding: 8px; }
    dt { color: var(--muted); font-size: 11px; text-transform: uppercase; }
    dd { font-size: 20px; font-weight: 800; margin: 0; }
    .graph-frame { background: var(--panel); border: 1px solid var(--line); overflow: auto; padding: 12px; }
    svg { display: block; min-width: 720px; width: 100%; }
    [class*="-edge"] { fill: none; stroke: var(--green); stroke-linecap: round; stroke-width: 2.5; }
    [class*="-arrowhead"] { fill: var(--green); }
    [class*="-section"] rect { fill: #f8faf7; stroke: #cfd8cf; stroke-dasharray: 4 4; stroke-width: 1; }
    [class*="-section-title"] { fill: var(--muted); font-size: 11px; font-weight: 800; text-anchor: start; text-transform: uppercase; }
    [class*="-node"] rect { fill: #fff; stroke: var(--line); stroke-width: 1; }
    [class*="-source"] rect { stroke: #6a9f45; stroke-width: 2; }
    [class*="-runtime"] rect { stroke: #0f603b; stroke-width: 2; }
    [class*="-warehouse"] rect { stroke: #1f7a4d; stroke-width: 2; }
    [class*="-transform"] rect { stroke: #64748b; stroke-width: 2; }
    [class*="-publish"] rect { stroke: #a76011; stroke-width: 2; }
    [class*="-app"] rect { stroke: #155e75; stroke-width: 2; }
    [class*="-title"] { dominant-baseline: middle; fill: var(--ink); font-size: 13px; font-weight: 800; text-anchor: middle; }
    [class*="-subtitle"] { fill: var(--muted); font-size: 11px; text-anchor: middle; }
    [class*="-kind"] { fill: var(--muted); font-size: 9px; font-weight: 800; letter-spacing: 0.06em; text-anchor: middle; text-transform: uppercase; }
    .diagnostics { display: grid; gap: 6px; list-style: none; margin: 10px 0 0; padding: 0; }
    .diagnostics li { background: #fff; border: 1px solid var(--line); color: var(--muted); padding: 8px 10px; }
    .diagnostics li[data-level="error"] { border-color: #efb4a8; color: #7f1d1d; }
    .diagnostics b { color: var(--ink); display: inline-block; margin-right: 6px; }
    pre { background: #fff; border: 1px solid var(--line); overflow: auto; padding: 10px; }
  </style>
</head>
<body>
  <main>
    <h1>Eidos Graph Kit Review</h1>
    <p>Five tabs using the real library output. Use this to judge what is broken before adding features.</p>
    <nav class="tabs">${tabs}</nav>
    ${panels}
  </main>
  <script>
    const buttons = [...document.querySelectorAll("button[data-target]")];
    const panels = [...document.querySelectorAll(".panel")];
    for (const button of buttons) {
      button.addEventListener("click", () => {
        buttons.forEach((item) => item.classList.toggle("active", item === button));
        panels.forEach((panel) => panel.classList.toggle("active", panel.id === button.dataset.target));
      });
    }
  </script>
</body>
</html>`;

await writeFile(new URL("../demos/graph-kit-review.html", import.meta.url), html);
console.log("wrote demos/graph-kit-review.html");

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
