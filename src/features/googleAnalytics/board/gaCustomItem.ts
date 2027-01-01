import { CUSTOM_VIEWS, DATE_VIEWS, type GaCatalogItem, type GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import {
  customMetricDef,
  customReportKey,
  describeFilters,
  isDateReport,
  type GaCustomReport,
} from "@/features/googleAnalytics/lib/gaCustomReport";

const MAP_VIEWS: GaView[] = ["list", "map", "table", "bars", "donut", "columns"];

export function customCatalogItem(base: GaCatalogItem, report: GaCustomReport): GaCatalogItem {
  const single = report.dimensions.length === 1 ? report.dimensions[0].id : "";
  const views = isDateReport(report) ? DATE_VIEWS : single === "country" ? MAP_VIEWS : CUSTOM_VIEWS;
  return {
    ...base,
    dimension: single,
    report: customReportKey(report) ?? "",
    where: describeFilters(report),
    keyLabel: report.dimensions.map((d) => d.label).join(" / ") || base.keyLabel,
    metric: report.metrics[0]?.id ?? null,
    metrics: report.metrics.map((m) => m.id),
    metricDefs: Object.fromEntries(report.metrics.map((m) => [m.id, customMetricDef(m)])),
    views,
    ordered: report.sort === "dimension",
  };
}
