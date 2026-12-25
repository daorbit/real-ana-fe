import { catalogItemOf, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

export type GaStackLayout = "flow" | "chart";

const FLOW_VIEWS = new Set(["list", "table", "bars", "map", "donut", "number"]);

export function stackLayout(spec: GaWidgetSpec): GaStackLayout {
  const kind = catalogItemOf(spec)?.kind;
  if (kind === "overview" || kind === "joined") return "flow";
  return FLOW_VIEWS.has(spec.view) ? "flow" : "chart";
}
