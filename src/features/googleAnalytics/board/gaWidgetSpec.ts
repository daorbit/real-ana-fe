import { ChartBar, ChartColumn, ChartLine, ChartPie, Hash, LayoutDashboard, Table2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GA_METRICS, gaMetricName, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { GA_REPORT_METRICS, type GaReportMetric } from "@/features/googleAnalytics/board/gaReportCatalog";
import {
  GA_CATALOG_BY_ID,
  reportKeyOf,
  type GaCatalogItem,
  type GaSpan,
  type GaView,
} from "@/features/googleAnalytics/board/gaWidgetCatalog";

export type GaWidgetSpec = {
  widget: string;
  name: string;
  metric: string | null;
  view: GaView;
  top: number | null;
  span: GaSpan;
  row: number;
};

export const GA_VIEW_META: Record<GaView, { label: string; icon: LucideIcon }> = {
  table: { label: "Table", icon: Table2 },
  bars: { label: "Bars", icon: ChartBar },
  donut: { label: "Donut", icon: ChartPie },
  columns: { label: "Columns", icon: ChartColumn },
  line: { label: "Line", icon: ChartLine },
  number: { label: "Number", icon: Hash },
};

export const GA_OVERVIEW_ICON = LayoutDashboard;

export const GA_TOP_OPTIONS = [5, 10, 25];

export const GA_WIDTHS: { label: string; short: string; span: GaSpan }[] = [
  { label: "Small", short: "S", span: 1 },
  { label: "Medium", short: "M", span: 2 },
  { label: "Large", short: "L", span: 3 },
  { label: "Full", short: "Full", span: 4 },
];

export function catalogItemOf(spec: GaWidgetSpec): GaCatalogItem | undefined {
  return GA_CATALOG_BY_ID[spec.widget];
}

export function specFromCatalog(item: GaCatalogItem): GaWidgetSpec {
  return { widget: item.id, name: item.name, metric: item.metric, view: item.view, top: item.top, span: item.span, row: 0 };
}

export function metricLabel(item: GaCatalogItem, metric: string | null): string {
  if (!metric) return "Active users";
  if (item.kind === "report") return GA_REPORT_METRICS[metric as GaReportMetric]?.label ?? metric;
  return GA_METRICS[metric as GaMetricKey] ? gaMetricName(metric as GaMetricKey) : metric;
}

export function metricOptions(item: GaCatalogItem): { value: string; label: string }[] {
  return item.metrics.map((value) => ({ value, label: metricLabel(item, value) }));
}

function isAdditive(item: GaCatalogItem, metric: string | null): boolean {
  if (item.kind !== "report" || !metric) return true;
  return GA_REPORT_METRICS[metric as GaReportMetric]?.additive ?? true;
}

export function viewsFor(item: GaCatalogItem, metric: string | null): GaView[] {
  return isAdditive(item, metric) ? item.views : item.views.filter((v) => v !== "donut");
}

export function withMetric(spec: GaWidgetSpec, metric: string): GaWidgetSpec {
  const item = catalogItemOf(spec);
  if (!item) return spec;
  const views = viewsFor(item, metric);
  return { ...spec, metric, view: views.includes(spec.view) ? spec.view : (views[0] ?? spec.view) };
}

export function hasTopOption(item: GaCatalogItem): boolean {
  return item.kind === "live" || (item.kind === "report" && !item.ordered);
}

export function widgetSubtitle(spec: GaWidgetSpec, period: string): string {
  const item = catalogItemOf(spec);
  if (!item) return "";
  if (item.kind === "live") return "Right now";
  const parts = [
    item.kind === "overview" ? null : metricLabel(item, spec.metric),
    spec.top && hasTopOption(item) ? `Top ${spec.top}` : null,
    period,
  ];
  return parts.filter(Boolean).join(" · ");
}

export function isWidgetSpec(value: unknown): value is GaWidgetSpec {
  const spec = value as Partial<GaWidgetSpec> | null;
  return Boolean(spec && typeof spec.widget === "string" && GA_CATALOG_BY_ID[spec.widget] && typeof spec.name === "string");
}

export function reportDimensionsOf(specs: (GaWidgetSpec | null)[]): string {
  const dims = new Set<string>();
  for (const spec of specs) {
    const item = spec ? catalogItemOf(spec) : undefined;
    if (item?.kind === "report" && reportKeyOf(item)) dims.add(reportKeyOf(item));
  }
  return [...dims].sort().join(",");
}

export function mergeDimensions(dims: string, extra: string | null): string {
  if (!extra) return dims;
  return [...new Set([...dims.split(",").filter(Boolean), extra])].sort().join(",");
}

export function addedWidgetsOf(specs: (GaWidgetSpec | null)[]): string {
  return [...new Set(specs.flatMap((spec) => (spec ? [spec.widget] : [])))].sort().join(",");
}

export function newPanelId(): string {
  return `ga-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
