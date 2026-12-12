import type { GaCustomReport, GaField } from "@/features/googleAnalytics/lib/gaCustomReport";

export type GaCustomStarter = { id: string; label: string; dimensions: GaField[]; metrics: GaField[] };

export const GA_CUSTOM_STARTERS: GaCustomStarter[] = [
  {
    id: "pages",
    label: "Views by page",
    dimensions: [{ id: "pagePath", label: "Page path" }],
    metrics: [{ id: "screenPageViews", label: "Views" }],
  },
  {
    id: "sources",
    label: "Sessions by source",
    dimensions: [{ id: "sessionSourceMedium", label: "Session source / medium" }],
    metrics: [{ id: "sessions", label: "Sessions" }],
  },
  {
    id: "countries",
    label: "Users by country",
    dimensions: [{ id: "country", label: "Country" }],
    metrics: [{ id: "activeUsers", label: "Active users" }],
  },
  {
    id: "devices",
    label: "Users by device",
    dimensions: [{ id: "deviceCategory", label: "Device category" }],
    metrics: [{ id: "activeUsers", label: "Active users" }],
  },
  {
    id: "events",
    label: "Events by name",
    dimensions: [{ id: "eventName", label: "Event name" }],
    metrics: [{ id: "eventCount", label: "Event count" }],
  },
  {
    id: "landing",
    label: "Key events by landing page",
    dimensions: [{ id: "landingPage", label: "Landing page" }],
    metrics: [{ id: "keyEvents", label: "Key events" }],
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
  return {
    ...report,
    dimensions: starter.dimensions.map((f) => known(f, dimensionById)),
    metrics: starter.metrics.map((f) => known(f, metricById)),
  };
}

export function customReportName(report: GaCustomReport | undefined): string | null {
  if (!report || report.metrics.length === 0 || report.dimensions.length === 0) return null;
  return `${report.metrics[0].label} by ${report.dimensions.map((d) => d.label.toLowerCase()).join(" and ")}`.slice(0, 60);
}

export function customReportSource(report: GaCustomReport | undefined): string {
  const rows = report?.dimensions.map((d) => d.label).join(" + ") || "no rows yet";
  const numbers = report?.metrics.map((m) => m.label).join(", ") || "no numbers yet";
  return `${rows} × ${numbers}`;
}
