import { ChartBar, ChartColumn, ChartLine, ChartPie, Earth, Hash, LayoutDashboard, List, Table2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GA_METRICS, gaMetricName, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { reportMetricDef } from "@/features/googleAnalytics/board/gaReportCatalog";
import {
  CUSTOM_WIDGET_ID,
  GA_CATALOG_BY_ID,
  needsReport,
  reportKeyOf,
  type GaCatalogItem,
  type GaSpan,
  type GaView,
} from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { customCatalogItem } from "@/features/googleAnalytics/board/gaCustomItem";
import { emptyCustomReport, isCustomReport, type GaCustomReport } from "@/features/googleAnalytics/lib/gaCustomReport";

export type GaWidgetSpec = {
  widget: string;
  name: string;
  metric: string | null;
  view: GaView;
  top: number | null;
  span: GaSpan;
  row: number;
  custom?: GaCustomReport;
};

export const GA_VIEW_META: Record<GaView, { label: string; icon: LucideIcon }> = {
  list: { label: "List", icon: List },
  map: { label: "Map", icon: Earth },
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
  const item = GA_CATALOG_BY_ID[spec.widget];
  if (item?.custom && spec.custom) return customCatalogItem(item, spec.custom);
  return item;
}

export function specFromCatalog(item: GaCatalogItem): GaWidgetSpec {
  const spec: GaWidgetSpec = { widget: item.id, name: item.name, metric: item.metric, view: item.view, top: item.top, span: item.span, row: 0 };
  return item.custom ? { ...spec, custom: emptyCustomReport() } : spec;
}

export function withCustom(spec: GaWidgetSpec, custom: GaCustomReport): GaWidgetSpec {
  const ids = custom.metrics.map((m) => m.id);
  const metric = spec.metric && ids.includes(spec.metric) ? spec.metric : (ids[0] ?? null);
  const next = { ...spec, custom, metric };
  const item = catalogItemOf(next);
  const views = item ? viewsFor(item, metric) : [];
  return { ...next, view: views.includes(spec.view) ? spec.view : (views[0] ?? spec.view) };
}

export function metricLabel(item: GaCatalogItem, metric: string | null): string {
  if (!metric) return "Active users";
  if (item.kind === "report") return reportMetricDef(metric, item.metricDefs).label;
  return GA_METRICS[metric as GaMetricKey] ? gaMetricName(metric as GaMetricKey) : metric;
}

export function metricOptions(item: GaCatalogItem): { value: string; label: string }[] {
  return item.metrics.map((value) => ({ value, label: metricLabel(item, value) }));
}

function isAdditive(item: GaCatalogItem, metric: string | null): boolean {
  if (item.kind !== "report" || !metric) return true;
  return reportMetricDef(metric, item.metricDefs).additive;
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
  return item.kind === "live" || item.kind === "joined" || (item.kind === "report" && !item.ordered);
}

export function widgetSubtitle(spec: GaWidgetSpec, period: string): string {
  const item = catalogItemOf(spec);
  if (!item) return "";
  if (item.kind === "live") return "Right now";
  if (item.kind === "joined") return [`Top ${spec.top ?? 10}`, period].join(" · ");
  const parts = [
    item.kind === "overview" ? null : metricLabel(item, spec.metric),
    spec.top && hasTopOption(item) ? `Top ${spec.top}` : null,
    period,
  ];
  return parts.filter(Boolean).join(" · ");
}

export function isWidgetSpec(value: unknown): value is GaWidgetSpec {
  const spec = value as Partial<GaWidgetSpec> | null;
  if (!spec || typeof spec.widget !== "string" || !GA_CATALOG_BY_ID[spec.widget] || typeof spec.name !== "string") return false;
  return spec.widget !== CUSTOM_WIDGET_ID || isCustomReport(spec.custom);
}

export function reportDimensionsOf(specs: (GaWidgetSpec | null)[]): string {
  const dims = new Set<string>();
  for (const spec of specs) {
    const item = spec ? catalogItemOf(spec) : undefined;
    if (item && needsReport(item)) dims.add(reportKeyOf(item));
  }
  return [...dims].sort().join(",");
}

export function mergeDimensions(dims: string, extra: string | null): string {
  if (!extra) return dims;
  return [...new Set([...dims.split(","), ...extra.split(",")].filter(Boolean))].sort().join(",");
}

export function addedWidgetsOf(specs: (GaWidgetSpec | null)[]): string {
  return [...new Set(specs.flatMap((spec) => (spec ? [spec.widget] : [])))].sort().join(",");
}

export function newPanelId(): string {
  return `ga-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
