import assert from "node:assert/strict";
import test from "node:test";

import { analyzeGraph, edgePath, layeredLayout, renderSvg, type GraphInput } from "../src/index.js";

const graph: GraphInput = {
  nodes: [
    { id: "a", title: "A", layer: "one" },
    { id: "b", title: "B", layer: "two" },
    { id: "c", title: "C", layer: "two" },
    { id: "d", title: "D", layer: "three" },
  ],
  edges: [
    { from: "a", to: "b" },
    { from: "a", to: "c" },
    { from: "c", to: "d" },
    { from: "missing", to: "d" },
  ],
};

test("layeredLayout positions nodes and keeps valid edges", () => {
  const layout = layeredLayout(graph, { width: 1000, height: 300 });

  assert.equal(layout.nodes.length, 4);
  assert.equal(layout.edges.length, 3);
  assert.equal(layout.droppedEdges.length, 1);
  assert.equal(layout.diagnostics.some((item) => item.code === "missing-node"), true);
  assert.deepEqual(layout.layers, ["one", "two", "three"]);
  assert.equal(layout.nodes.find((node) => node.id === "a")?.x, 70);
  assert.equal(layout.nodes.find((node) => node.id === "d")?.x, 930);
});

test("edgePath returns a cubic SVG path", () => {
  const layout = layeredLayout(graph);
  const path = edgePath(layout.edges[0]!);

  assert.match(path, /^M \d+ \d+ C /);
});

test("renderSvg returns static SVG", () => {
  const layout = layeredLayout(graph);
  const svg = renderSvg(layout);

  assert.match(svg, /^<svg /);
  assert.match(svg, /<path /);
  assert.match(svg, /<rect /);
  assert.match(svg, /A/);
});

test("layout is deterministic for the same input", () => {
  const left = layeredLayout(graph);
  const right = layeredLayout(graph);

  assert.deepEqual(left, right);
});

test("svg renderer escapes text", () => {
  const layout = layeredLayout({
    nodes: [{ id: "x", title: "<script>", subtitle: "A & B", layer: "one" }],
    edges: [],
  });
  const svg = renderSvg(layout);

  assert.doesNotMatch(svg, /<script>/);
  assert.match(svg, /&lt;script&gt;/);
  assert.match(svg, /A &amp; B/);
});

test("analyzeGraph reports cycles, back edges, long edges, and fan-in", () => {
  const diagnostics = analyzeGraph(
    {
      nodes: [
        { id: "a", title: "A", layer: "one" },
        { id: "b", title: "B", layer: "two" },
        { id: "c", title: "C", layer: "three" },
        { id: "d", title: "D", layer: "four" },
        { id: "e", title: "E", layer: "one" },
        { id: "f", title: "F", layer: "one" },
      ],
      edges: [
        { from: "a", to: "b" },
        { from: "b", to: "c" },
        { from: "c", to: "a" },
        { from: "a", to: "d" },
        { from: "e", to: "b" },
        { from: "f", to: "b" },
      ],
    },
    { layers: ["one", "two", "three", "four"], fanInWarningAt: 3 },
  );

  assert.equal(diagnostics.some((item) => item.code === "cycle"), true);
  assert.equal(diagnostics.some((item) => item.code === "back-edge"), true);
  assert.equal(diagnostics.some((item) => item.code === "long-edge"), true);
  assert.equal(diagnostics.some((item) => item.code === "fan-in"), true);
});
