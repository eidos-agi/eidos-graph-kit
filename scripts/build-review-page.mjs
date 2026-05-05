import { mkdir, writeFile } from "node:fs/promises";
import { layoutGraph, renderSvg } from "../dist/src/index.js";

const makeIcon = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const icons = {
  railway: makeIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4" fill="#17201b"/><path d="M7 8h10M7 12h10M7 16h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'),
  supabase: makeIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M13 3v8h7L10 21v-8H4L13 3z" fill="#249361"/></svg>'),
  greenmark: makeIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 4C10 4 5 10 5 19c7 0 14-5 15-15z" fill="#6a9f45"/><path d="M7 17c5-4 7-9 9-11" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'),
  source: makeIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#6a9f45"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg>'),
  transform: makeIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 7h12m4 0-3-3m3 3-3 3M20 17H8m-4 0 3-3m-3 3 3 3" stroke="#64748b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'),
  publish: makeIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3v12m0-12 4 4m-4-4-4 4m-4 10h16" stroke="#a76011" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'),
};

const popover = (author, details, links = []) => ({ author, details, links });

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
        { id: "fleetio", title: "Fleetio", subtitle: "fleet source", iconDataUrl: icons.source, kind: "source", layer: "source", section: "sources", popover: popover("Data daemon", "Fleet maintenance and asset source feeding bronze loads.", [{ label: "Source", href: "#" }, { label: "Runbook", href: "#" }]) },
        { id: "sage", title: "Sage", subtitle: "finance source", iconDataUrl: icons.source, kind: "source", layer: "source", section: "sources", popover: popover("Finance", "Accounting source for revenue, costs, and financial reports.", [{ label: "Owner", href: "#" }]) },
        { id: "hubspot", title: "HubSpot", subtitle: "sales source", iconDataUrl: icons.source, kind: "source", layer: "source", section: "sources", popover: popover("Sales", "CRM source for deals, customers, and pipeline movement.", [{ label: "CRM", href: "#" }]) },
        { id: "dagster", title: "data-daemon-v5", subtitle: "Dagster runtime", iconDataUrl: icons.railway, kind: "runtime", layer: "runtime", section: "railway", popover: popover("Platform", "Orchestrates source pulls, dbt transforms, and publish assets.", [{ label: "Logs", href: "#" }, { label: "Deploy", href: "#" }]) },
        { id: "ops", title: "ops-postgres", subtitle: "run metadata", iconDataUrl: icons.railway, kind: "warehouse", layer: "meta", section: "railway", popover: popover("Platform", "Stores daemon run state, proofs, failures, and operator evidence.", [{ label: "Table", href: "#" }]) },
        { id: "bronze", title: "bronze", subtitle: "raw dlt loads", iconDataUrl: icons.supabase, kind: "warehouse", layer: "bronze", section: "supabase", popover: popover("Warehouse", "Raw landing schema. This should stay close to source shape.", [{ label: "Schema", href: "#" }]) },
        { id: "dbt", title: "dbt", subtitle: "transforms", iconDataUrl: icons.transform, kind: "transform", layer: "transform", section: "railway", popover: popover("Analytics engineering", "Turns bronze records into cleaned silver models and publishable gold assets.", [{ label: "Models", href: "#" }]) },
        { id: "silver", title: "silver", subtitle: "clean models", iconDataUrl: icons.supabase, kind: "warehouse", layer: "silver", section: "supabase", popover: popover("Warehouse", "Cleaned business entities with source quirks normalized.", [{ label: "Docs", href: "#" }]) },
        { id: "publish", title: "publish", subtitle: "scorecard asset", iconDataUrl: icons.publish, kind: "publish", layer: "publish", section: "railway", popover: popover("Analytics engineering", "Publishes the dashboard-facing contract after validation.", [{ label: "Asset", href: "#" }, { label: "Proof", href: "#" }]) },
        { id: "gold", title: "gold", subtitle: "Supabase", iconDataUrl: icons.supabase, kind: "warehouse", layer: "serve", section: "supabase", popover: popover("Warehouse", "Business-facing schema exposed through PostgREST and RLS.", [{ label: "RLS", href: "#" }]) },
        { id: "cerebro", title: "Cerebro", subtitle: "business app", iconDataUrl: icons.greenmark, kind: "app", layer: "app", section: "apps", popover: popover("Product", "Stakeholder-facing SaaS dashboard for daily business operations.", [{ label: "Open", href: "#" }]) },
        { id: "qa", title: "QA", subtitle: "operator proof", iconDataUrl: icons.greenmark, kind: "app", layer: "app", section: "apps", popover: popover("Platform", "Internal operator app for checks, wiki, deploys, and infrastructure proof.", [{ label: "Open", href: "#" }]) },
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
    [class*="-node"] [class*="-hit-area"] { cursor: pointer; fill: transparent; stroke: transparent; }
    [class*="-source"] rect { stroke: #6a9f45; stroke-width: 2; }
    [class*="-runtime"] rect { stroke: #0f603b; stroke-width: 2; }
    [class*="-warehouse"] rect { stroke: #1f7a4d; stroke-width: 2; }
    [class*="-transform"] rect { stroke: #64748b; stroke-width: 2; }
    [class*="-publish"] rect { stroke: #a76011; stroke-width: 2; }
    [class*="-app"] rect { stroke: #155e75; stroke-width: 2; }
    [class*="-title"] { dominant-baseline: middle; fill: var(--ink); font-size: 13px; font-weight: 800; text-anchor: middle; }
    [class*="-subtitle"] { fill: var(--muted); font-size: 11px; text-anchor: middle; }
    [class*="-kind"] { fill: var(--muted); font-size: 9px; font-weight: 800; letter-spacing: 0.06em; text-anchor: middle; text-transform: uppercase; }
    [class*="-popover"] { display: none; }
    [class*="-node"].is-active > rect:not([class*="-hit-area"]) { filter: drop-shadow(0 0 0.35rem rgba(31, 122, 77, 0.22)); }
    .floating-popover { background: #fff; border: 1px solid #cfd8cf; box-shadow: 0 16px 34px rgba(23, 32, 27, 0.18); color: var(--ink); display: none; font: 13px/1.4 ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 320px; min-width: 280px; padding: 12px; position: fixed; z-index: 20; }
    .floating-popover.is-visible { display: block; }
    .floating-popover strong { display: block; font-size: 14px; margin-bottom: 2px; }
    .floating-popover [class*="-popover-author"] { color: #1f7a4d; display: block; font-size: 11px; font-weight: 800; margin-bottom: 6px; text-transform: uppercase; }
    .floating-popover [class*="-popover-details"] { color: #334139; display: block; margin: 0 0 10px; }
    .floating-popover [class*="-popover-links"] { display: flex; flex-wrap: wrap; gap: 6px; }
    .floating-popover [class*="-popover-pill"] { border: 1px solid #d9dfd7; color: var(--ink); display: inline-block; padding: 4px 7px; text-decoration: none; }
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
  <div class="floating-popover" id="floating-popover"></div>
  <script>
    const buttons = [...document.querySelectorAll("button[data-target]")];
    const panels = [...document.querySelectorAll(".panel")];
    const floatingPopover = document.querySelector("#floating-popover");
    let pinnedNode = undefined;
    for (const button of buttons) {
      button.addEventListener("click", () => {
        buttons.forEach((item) => item.classList.toggle("active", item === button));
        panels.forEach((panel) => panel.classList.toggle("active", panel.id === button.dataset.target));
        pinnedNode = undefined;
        activateNode(undefined);
      });
    }
    const graphNodes = () => [...document.querySelectorAll('[class*="-nodes"] > [class*="-node"]')];
    const visibleNodeRect = (node) => {
      const rects = [...node.querySelectorAll("rect")].filter((rect) => !rect.getAttribute("class")?.includes("-hit-area"));
      return rects[0]?.getBoundingClientRect() ?? node.getBoundingClientRect();
    };
    const positionPopover = (activeNode) => {
      const card = activeNode?.querySelector('[class*="-popover-card"]');
      if (!activeNode || !card || !floatingPopover) {
        floatingPopover?.classList.remove("is-visible");
        return;
      }
      floatingPopover.innerHTML = card.innerHTML;
      const rect = visibleNodeRect(activeNode);
      const margin = 12;
      const popoverWidth = 320;
      let left = rect.right + margin;
      if (left + popoverWidth > window.innerWidth - margin) left = rect.left - popoverWidth - margin;
      let top = rect.top - 8;
      floatingPopover.style.left = Math.max(margin, left) + "px";
      floatingPopover.style.top = Math.max(margin, Math.min(top, window.innerHeight - 180)) + "px";
      floatingPopover.classList.add("is-visible");
    };
    const activateNode = (activeNode) => {
      for (const node of graphNodes()) node.classList.toggle("is-active", node === activeNode);
      activeNode?.parentElement?.appendChild(activeNode);
      positionPopover(activeNode);
    };
    for (const node of graphNodes()) {
      node.addEventListener("mouseenter", () => activateNode(node));
      node.addEventListener("mouseleave", () => {
        if (pinnedNode !== node) activateNode(pinnedNode);
      });
      node.addEventListener("pointerenter", () => activateNode(node));
      node.addEventListener("pointerleave", () => {
        if (pinnedNode !== node) activateNode(pinnedNode);
      });
      node.addEventListener("focus", () => activateNode(node));
      node.addEventListener("blur", () => {
        if (pinnedNode !== node) activateNode(pinnedNode);
      });
      node.addEventListener("click", () => {
        pinnedNode = pinnedNode === node ? undefined : node;
        activateNode(pinnedNode ?? node);
      });
    }
    document.addEventListener("mousemove", (event) => {
      if (pinnedNode) return;
      const target = document.elementFromPoint(event.clientX, event.clientY);
      const activeNode = target?.closest?.('[class*="-nodes"] > [class*="-node"]');
      if (target?.closest?.(".floating-popover")) return;
      activateNode(activeNode);
    });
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
