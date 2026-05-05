import { layeredLayout, renderSvg, type GraphInput } from "../src/index.js";

export const greenmarkDataDaemonGraph: GraphInput = {
  nodes: [
    { id: "fleetio", title: "Fleetio", subtitle: "fleet and maintenance source", kind: "source", layer: "source" },
    { id: "sage", title: "Sage Intacct", subtitle: "finance source", kind: "source", layer: "source" },
    { id: "hubspot", title: "HubSpot", subtitle: "sales source", kind: "source", layer: "source" },
    { id: "dagster", title: "data-daemon-v5", subtitle: "Dagster daemon + webserver", kind: "runtime", layer: "runtime" },
    { id: "ops", title: "ops-postgres", subtitle: "runs, tags, dbt artifacts", kind: "warehouse", layer: "meta" },
    { id: "bronze", title: "bronze schemas", subtitle: "dlt raw loads", kind: "warehouse", layer: "bronze" },
    { id: "dbt", title: "dbt transforms", subtitle: "freshness + silver models", kind: "transform", layer: "transform" },
    { id: "silver", title: "silver models", subtitle: "canonical dims and maps", kind: "warehouse", layer: "silver" },
    { id: "publish", title: "publish asset", subtitle: "metric stage scorecard", kind: "publish", layer: "publish" },
    { id: "gold", title: "Supabase gold", subtitle: "website-facing scorecards", kind: "warehouse", layer: "serve" },
    { id: "cerebro", title: "Cerebro", subtitle: "business dashboard", kind: "app", layer: "app" },
    { id: "qa", title: "Cerebro QA", subtitle: "operator proof", kind: "app", layer: "app" },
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
};

const layout = layeredLayout(greenmarkDataDaemonGraph, { width: 1000, height: 330 });
console.log(renderSvg(layout, { showLabels: true }));
