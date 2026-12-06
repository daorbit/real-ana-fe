import { WIDGET_MAP, type Placed } from "@/features/analytics/widgetCatalog";
import type { HomeLayout } from "@/features/analytics/homeLayout";

export function boardLayoutFrom(placed: Placed[]): HomeLayout {
  const layout: HomeLayout = { metrics: [], main: [], side: [] };
  for (const p of placed) {
    if (WIDGET_MAP[p.id]?.kind === "metric") layout.metrics.push(p.id);
    else if (p.span >= 2) layout.main.push(p.id);
    else layout.side.push(p.id);
  }
  return layout;
}
