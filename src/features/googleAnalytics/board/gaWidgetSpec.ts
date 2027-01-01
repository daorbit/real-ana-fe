import { ChartBar, ChartColumn, ChartLine, ChartPie, Earth, Hash, List, Table2 } from "lucide-react";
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
import {
  emptyCustomReport,
  isCustomReport,
  isDateReport,
  type GaCustomReport,
} from "@/features/googleAnalytics/lib/gaCustomReport";

export type GaWidgetSpec = {
  widget: string;
  name: string;
  metric: string | null;
  view: GaView;
  top: number | null;
  span: GaSpan;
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

export const GA_TOP_OPTIONS = [5, 10, 25];

export const GA_SIZES: { label: string; span: GaSpan }[] = [
  { label: "Small", span: 1 },
  { label: "Medium", span: 2 },
  { label: "Full", span: 3 },
];

export function catalogItemOf(spec: GaWidgetSpec): GaCatalogItem | undefined {
  const item = GA_CATALOG_BY_ID[spec.widget];
  if (item?.custom && spec.custom) return customCatalogItem(item, spec.custom);
  return item;
}

export function specFromCatalog(item: GaCatalogItem): GaWidgetSpec {
  const spec: GaWidgetSpec = { widget: item.id, name: item.name, metric: item.metric, view: item.view, top: item.top, span: item.span };
  return item.custom ? { ...spec, custom: emptyCustomReport() } : spec;
}

export function withCustom(spec: GaWidgetSpec, custom: GaCustomReport): GaWidgetSpec {
  const ids = custom.metrics.map((m) => m.id);
  const metric = spec.metric && ids.includes(spec.metric) ? spec.metric : (ids[0] ?? null);
  const next = { ...spec, custom, metric };
  const item = catalogItemOf(next);
  const views = item ? viewsFor(item, metric) : [];
  const becameDaily = isDateReport(custom) && !isDateReport(spec.custom);
  return { ...next, view: views.includes(spec.view) && !becameDaily ? spec.view : (views[0] ?? spec.view) };
}

export function customSpecFrom(spec: GaWidgetSpec): GaWidgetSpec | null {
  const item = catalogItemOf(spec);
  if (!item || item.custom || item.kind !== "report" || item.report || !item.dimension || !spec.metric) return null;
  const custom: GaCustomReport = {
    ...emptyCustomReport(),
    dimensions: [{ id: item.dimension, label: item.keyLabel }],
    metrics: [{ id: spec.metric, label: metricLabel(item, spec.metric) }],
    sort: item.ordered ? "dimension" : "metric",
  };
  return withCustom({ ...spec, widget: CUSTOM_WIDGET_ID, top: spec.top ?? 10 }, custom);
}

export function metricLabel(item: GaCatalogItem, metric: string | null): string {
  if (!metric) return "Visitors";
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
  if (item.custom && !item.report) return "Pick dimensions and metrics";
  const parts = [
    metricLabel(item, spec.metric),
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

export function reportDimensionsOf(specs: GaWidgetSpec[]): string {
  const dims = new Set<string>();
  for (const spec of specs) {
    const item = catalogItemOf(spec);
    if (item && needsReport(item)) dims.add(reportKeyOf(item));
  }
  return [...dims].sort().join(",");
}

export function mergeDimensions(dims: string, extra: string): string {
  return [...new Set([...dims.split(","), ...extra.split(",")].filter(Boolean))].sort().join(",");
}

export function newWidgetId(): string {
  return `ga-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
