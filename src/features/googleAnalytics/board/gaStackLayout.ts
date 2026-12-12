import { catalogItemOf, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

export type GaStackLayout = "flow" | "chart" | "number";

const FLOW_VIEWS = new Set(["list", "table", "bars", "map"]);

export function stackLayout(spec: GaWidgetSpec): GaStackLayout {
  const kind = catalogItemOf(spec)?.kind;
  if (kind === "overview" || kind === "joined") return "flow";
  if (spec.view === "number") return "number";
  return FLOW_VIEWS.has(spec.view) ? "flow" : "chart";
}
