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
- built JS stays below the current 12 KB budget

If we ever need to cross one of those boundaries, it should be a conscious versioned decision, not dependency drift.

## Use

```ts
import { layeredLayout, renderSvg } from "@eidos-agi/graph-kit";

const layout = layeredLayout({
  nodes: [
    { id: "source", title: "Source", layer: "input" },
    { id: "runtime", title: "Runtime", layer: "work" },
    { id: "output", title: "Output", layer: "serve" }
  ],
  edges: [
    { from: "source", to: "runtime" },
    { from: "runtime", to: "output" }
  ]
});

const svg = renderSvg(layout);
```

## Current Layout Algorithm

`layeredLayout` groups nodes by their declared `layer`, positions layers left-to-right, and spreads nodes within each layer top-to-bottom. Edges resolve to positioned node pairs and can be rendered as cubic paths.

This is deliberately simple. The next useful algorithms are:

- crossing minimization inside each layer
- edge bundling for repeated source-to-runtime paths
- automatic layer inference from a DAG
- collision-aware card sizing
