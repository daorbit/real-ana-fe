import { encodeFilters } from "@/features/googleAnalytics/lib/gaFilterCodec";
import {
  GA_FORMATS,
  GA_REPORT_METRICS,
  type GaReportMetric,
  type GaReportMetricDef,
} from "@/features/googleAnalytics/board/gaReportCatalog";

export type GaField = { id: string; label: string; type?: string };

export type GaFilterOp = "eq" | "ne" | "has" | "nhas" | "start" | "end" | "re" | "nre";

export type GaCustomFilter = { field: GaField | null; op: GaFilterOp; value: string };

export type GaCustomSort = "metric" | "dimension";

export type GaCustomReport = {
  dimensions: GaField[];
  metrics: GaField[];
  sort: GaCustomSort;
  filters: GaCustomFilter[];
};

export const GA_CUSTOM_LIMITS = { dimensions: 2, metrics: 6, filters: 3, value: 120 };

export const GA_FILTER_OPS: { value: GaFilterOp; label: string }[] = [
  { value: "eq", label: "is" },
  { value: "ne", label: "is not" },
  { value: "has", label: "contains" },
  { value: "nhas", label: "doesn't contain" },
  { value: "start", label: "starts with" },
  { value: "end", label: "ends with" },
  { value: "re", label: "matches regex" },
  { value: "nre", label: "doesn't match regex" },
];

const OP_LABELS = Object.fromEntries(GA_FILTER_OPS.map((op) => [op.value, op.label])) as Record<GaFilterOp, string>;

export function emptyCustomReport(): GaCustomReport {
  return { dimensions: [], metrics: [], sort: "metric", filters: [] };
}

export function isCustomReport(value: unknown): value is GaCustomReport {
  const report = value as Partial<GaCustomReport> | null;
  return Boolean(report && Array.isArray(report.dimensions) && Array.isArray(report.metrics) && Array.isArray(report.filters));
}

export function isDateReport(report: GaCustomReport | undefined): boolean {
  return report?.dimensions.length === 1 && report.dimensions[0].id === "date";
}

export function withDimensions(report: GaCustomReport, dimensions: GaField[]): GaCustomReport {
  const next = { ...report, dimensions };
  if (isDateReport(next)) return { ...next, sort: "dimension" };
  return isDateReport(report) ? { ...next, sort: "metric" } : next;
}

export function activeFilters(report: GaCustomReport): (GaCustomFilter & { field: GaField })[] {
  return report.filters.filter((f): f is GaCustomFilter & { field: GaField } => Boolean(f.field && f.value.trim()));
}

export function customReportKey(report: GaCustomReport): string | null {
  if (report.dimensions.length === 0 || report.metrics.length === 0) return null;
  const filters = encodeFilters(activeFilters(report));
  const dims = report.dimensions.map((d) => d.id).join(".");
  const metrics = report.metrics.map((m) => m.id).join(".");
  return `x~${dims}~${metrics}~${report.sort === "dimension" ? "d" : "m"}~${filters}`;
}

export function describeFilter(filter: GaCustomFilter & { field: GaField }): string {
  return `${filter.field.label} ${OP_LABELS[filter.op]} "${filter.value.trim()}"`;
}

export function describeFilters(report: GaCustomReport): string | undefined {
  const list = activeFilters(report).map(describeFilter);
  return list.length > 0 ? list.join(" and ") : undefined;
}

const TIME_SCALE: Record<string, number> = { TYPE_MILLISECONDS: 0.001, TYPE_MINUTES: 60, TYPE_HOURS: 3600 };

function formatFor(field: GaField): (value: number) => string {
  const type = field.type ?? "";
  if (type === "TYPE_SECONDS") return GA_FORMATS.seconds;
  if (TIME_SCALE[type]) return (value: number) => GA_FORMATS.seconds(value * TIME_SCALE[type]);
  if (type === "TYPE_CURRENCY") return GA_FORMATS.money;
  if (type === "TYPE_INTEGER") return GA_FORMATS.count;
  if (/rate$/i.test(field.id)) return GA_FORMATS.ratio;
  return GA_FORMATS.decimal;
}

export function customMetricDef(field: GaField): GaReportMetricDef {
  const known = GA_REPORT_METRICS[field.id as GaReportMetric];
  if (known) return { ...known, label: field.label };
  const additive =
    field.type !== "TYPE_FLOAT" && !/^average/.test(field.id) && !/rate$/i.test(field.id) && !/Per[A-Z]/.test(field.id);
  return { label: field.label, format: formatFor(field), additive };
}
