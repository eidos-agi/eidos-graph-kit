export type GraphNodeKind =
  | "source"
  | "runtime"
  | "warehouse"
  | "transform"
  | "publish"
  | "app"
  | "group"
  | "service"
  | "note";

export type GraphNode = {
  id: string;
  title: string;
  subtitle?: string;
  kind?: GraphNodeKind;
  layer: string;
  weight?: number;
};

export type GraphEdge = {
  from: string;
  to: string;
  label?: string;
};

export type PositionedNode = GraphNode & {
  x: number;
  y: number;
};

export type PositionedEdge = GraphEdge & {
  fromNode: PositionedNode;
  toNode: PositionedNode;
};

export type GraphInput = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type GraphLayout = {
  width: number;
  height: number;
  nodes: PositionedNode[];
  edges: PositionedEdge[];
  layers: string[];
  droppedEdges: GraphEdge[];
};

export type LayeredLayoutOptions = {
  width?: number;
  height?: number;
  marginX?: number;
  marginY?: number;
  layerOrder?: string[];
};

export function layeredLayout(input: GraphInput, options: LayeredLayoutOptions = {}): GraphLayout {
  const width = options.width ?? 1000;
  const height = options.height ?? 360;
  const marginX = options.marginX ?? 70;
  const marginY = options.marginY ?? 58;
  const layers = options.layerOrder ?? unique(input.nodes.map((node) => node.layer));
  const availableX = Math.max(1, width - marginX * 2);
  const availableY = Math.max(1, height - marginY * 2);

  const nodes = input.nodes.map((node) => {
    const layerIndex = Math.max(0, layers.indexOf(node.layer));
    const layerNodes = stableSortByWeight(input.nodes.filter((item) => item.layer === node.layer));
    const rank = layerNodes.findIndex((item) => item.id === node.id);
    const x = layers.length === 1 ? width / 2 : marginX + layerIndex * (availableX / (layers.length - 1));
    const y = layerNodes.length === 1 ? height / 2 : marginY + rank * (availableY / (layerNodes.length - 1));

    return {
      ...node,
      x: Math.round(x),
      y: Math.round(y),
    };
  });

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const edges: PositionedEdge[] = [];
  const droppedEdges: GraphEdge[] = [];

  for (const edge of input.edges) {
    const fromNode = byId.get(edge.from);
    const toNode = byId.get(edge.to);

    if (!fromNode || !toNode) {
      droppedEdges.push(edge);
    } else {
      edges.push({ ...edge, fromNode, toNode });
    }
  }

  return { width, height, nodes, edges, layers, droppedEdges };
}

export type SvgRenderOptions = {
  nodeWidth?: number;
  nodeHeight?: number;
  classPrefix?: string;
  showLabels?: boolean;
};

export function edgePath(edge: PositionedEdge): string {
  const midpoint = Math.round((edge.fromNode.x + edge.toNode.x) / 2);
  return `M ${edge.fromNode.x} ${edge.fromNode.y} C ${midpoint} ${edge.fromNode.y}, ${midpoint} ${edge.toNode.y}, ${edge.toNode.x} ${edge.toNode.y}`;
}

export function renderSvg(layout: GraphLayout, options: SvgRenderOptions = {}): string {
  const nodeWidth = options.nodeWidth ?? 132;
  const nodeHeight = options.nodeHeight ?? 76;
  const prefix = options.classPrefix ?? "egk";
  const showLabels = options.showLabels ?? false;

  const edges = layout.edges
    .map((edge) => `<path class="${prefix}-edge" d="${escapeAttr(edgePath(edge))}" />`)
    .join("");
  const nodes = layout.nodes
    .map((node) => {
      const x = node.x - nodeWidth / 2;
      const y = node.y - nodeHeight / 2;
      const subtitle = node.subtitle ? `<text x="${node.x}" y="${node.y + 16}" class="${prefix}-subtitle">${escapeText(node.subtitle)}</text>` : "";
      const label = showLabels && node.kind ? `<text x="${node.x}" y="${node.y - 22}" class="${prefix}-kind">${escapeText(node.kind)}</text>` : "";

      return [
        `<g class="${prefix}-node ${prefix}-${escapeAttr(node.kind ?? "node")}">`,
        `<rect x="${x}" y="${y}" width="${nodeWidth}" height="${nodeHeight}" rx="7" />`,
        label,
        `<text x="${node.x}" y="${node.y - 2}" class="${prefix}-title">${escapeText(node.title)}</text>`,
        subtitle,
        "</g>",
      ].join("");
    })
    .join("");

  return [
    `<svg viewBox="0 0 ${layout.width} ${layout.height}" xmlns="http://www.w3.org/2000/svg">`,
    "<defs>",
    `<marker id="${prefix}-arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">`,
    `<polygon points="0 0, 10 3.5, 0 7" class="${prefix}-arrowhead" />`,
    "</marker>",
    "</defs>",
    `<g class="${prefix}-edges" marker-end="url(#${prefix}-arrowhead)">${edges}</g>`,
    `<g class="${prefix}-nodes">${nodes}</g>`,
    "</svg>",
  ].join("");
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function stableSortByWeight(nodes: GraphNode[]): GraphNode[] {
  return nodes
    .map((node, index) => ({ node, index }))
    .sort((left, right) => {
      const weight = (right.node.weight ?? 0) - (left.node.weight ?? 0);
      return weight === 0 ? left.index - right.index : weight;
    })
    .map((item) => item.node);
}

function escapeText(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeAttr(value: string): string {
  return escapeText(value).replaceAll('"', "&quot;");
}
