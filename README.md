# Eidos Graph Kit

Private Eidos-owned graph layout and static rendering toolkit.

## North Star

Amazing here means small and dependable:

- no runtime dependencies
- no browser-only assumptions
- no hidden state
- no auto-updating outside layout engine
- deterministic output for the same input
- useful from server-rendered pages first
- simple enough that Codex can safely modify it

This exists for small operator maps, infrastructure diagrams, data-flow maps, and proof surfaces where we want:

- deterministic layout
- no runtime graph dependency
- server-renderable SVG/HTML
- enough algorithmic structure that nodes are actually connected
- portable output for Hono, Next, Astro, static HTML, or CLI reports

It is not trying to replace React Flow, Cytoscape, D3, or ELK for large interactive graph applications.

## Guardrails

Run:

```sh
npm run verify
```

The guard checks:

- package has zero runtime dependencies
- source does not import heavyweight graph/browser runtimes
- built JS stays below the current 19.5 KB budget

The budget includes layout modes, node/edge geometry diagnostics, obstacle-aware connector routing, and labeled section boxes. If we ever need to cross one of those boundaries again, it should be a conscious versioned decision, not dependency drift.

## Review Harness

Build the package and generate the local review page:

```sh
npm run build
node scripts/build-review-page.mjs
python3 -m http.server 4191
```

Then open:

```text
http://localhost:4191/demos/graph-kit-review.html
```

The page has five tabs that exercise the real renderer: Data Daemon, Hub Spokes, Diamond, Crowded, and Bad Input. Keep this page intentionally blunt. It should expose layout failures, dropped edges, cycles, back-edges, long jumps, and fan-in pressure before we ship the kit into another app.

## Use

```ts
import { layoutGraph, renderSvg } from "@eidos-agi/graph-kit";

const layout = layoutGraph(
  {
    nodes: [
      { id: "source", title: "Source", layer: "input" },
      { id: "runtime", title: "Runtime", layer: "work" },
      { id: "output", title: "Output", layer: "serve" }
    ],
    edges: [
      { from: "source", to: "runtime" },
      { from: "runtime", to: "output" }
    ]
  },
  { mode: "pipeline" }
);

const svg = renderSvg(layout);
```

## Current Layout Algorithms

`layoutGraph` currently supports three deterministic modes:

- `pipeline`: left-to-right declared layers for ETL and data-flow maps.
- `hubSpoke`: one central node with satellites arranged around it.
- `fanIn`: many sources arranged into two input columns feeding one runtime or collector.

`layeredLayout` remains available as the compatibility entrypoint for pipeline-style graphs. Edges resolve to positioned node pairs and can be rendered as cubic paths. Layouts also include diagnostics from `analyzeGraph` so callers can surface missing nodes, cycles, back-edges, long jumps, and crowded fan-in.

The layout also understands the rendered card footprint. It expands cramped canvases rather than placing node cards on top of each other, reports geometry diagnostics for node overlap and suspicious edge overlap, and routes connectors around blocking node boxes when the default curve would pass behind a card.

Nodes can carry optional `iconDataUrl` values for item-level corner icons and optional `popover` metadata for hover inspection. Popovers support a title, author or owner, details, and links that callers can style as pills. Nodes can also belong to labeled `sections`, such as Railway, Supabase, or app surfaces. The renderer draws section boxes behind their child nodes and can place a base64 icon in the section corner.

This is deliberately simple. The next useful algorithms are:

- crossing minimization inside each layer
- edge bundling for repeated source-to-runtime paths
- automatic layer inference from a DAG
- collision-aware card sizing
