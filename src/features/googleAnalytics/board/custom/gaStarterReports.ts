import { withDimensions, type GaCustomReport, type GaField } from "@/features/googleAnalytics/lib/gaCustomReport";

export type GaCustomStarter = { id: string; label: string; dimensions: GaField[]; metrics: GaField[] };

export const GA_CUSTOM_STARTERS: GaCustomStarter[] = [
  {
    id: "daily",
    label: "Visits by day",
    dimensions: [{ id: "date", label: "Date" }],
    metrics: [{ id: "sessions", label: "Sessions" }],
  },
  {
    id: "pages",
    label: "Views by page",
    dimensions: [{ id: "pagePath", label: "Page path" }],
    metrics: [{ id: "screenPageViews", label: "Views" }],
  },
  {
    id: "sources",
    label: "Visits by source",
    dimensions: [{ id: "sessionSourceMedium", label: "Session source / medium" }],
    metrics: [{ id: "sessions", label: "Sessions" }],
  },
  {
    id: "countries",
    label: "Visitors by country",
    dimensions: [{ id: "country", label: "Country" }],
    metrics: [{ id: "activeUsers", label: "Active users" }],
  },
  {
    id: "devices",
    label: "Visitors by device",
    dimensions: [{ id: "deviceCategory", label: "Device category" }],
    metrics: [{ id: "activeUsers", label: "Active users" }],
  },
  {
    id: "events",
    label: "Events by name",
    dimensions: [{ id: "eventName", label: "Event name" }],
    metrics: [{ id: "eventCount", label: "Event count" }],
  },
];

function known(field: GaField, lookup: Map<string, GaField>): GaField {
  return lookup.get(field.id) ?? field;
}

export function applyStarter(
  report: GaCustomReport,
  starter: GaCustomStarter,
  dimensionById: Map<string, GaField>,
  metricById: Map<string, GaField>,
): GaCustomReport {
  const dimensions = starter.dimensions.map((f) => known(f, dimensionById));
  return { ...withDimensions(report, dimensions), metrics: starter.metrics.map((f) => known(f, metricById)) };
}

export function customReportName(report: GaCustomReport | undefined): string | null {
  if (!report || report.metrics.length === 0 || report.dimensions.length === 0) return null;
  return `${report.metrics[0].label} by ${report.dimensions.map((d) => d.label.toLowerCase()).join(" and ")}`.slice(0, 60);
}
