import { safeFileName, saveBlob, toCsv } from "@/shared/lib/saveBlob";
import { PREVIOUS_PREFIX, formatDimensionKey, reportMetricDef } from "@/features/googleAnalytics/board/gaReportCatalog";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import type { GoogleAnalyticsReport } from "@/shared/types";

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function downloadReportCsv(name: string, item: GaCatalogItem, report: GoogleAnalyticsReport, period: string) {
  const metrics = report.metrics.filter((m) => !m.startsWith(PREVIOUS_PREFIX));
  const header: string[] = [item.keyLabel];
  for (const metric of metrics) {
    const label = reportMetricDef(metric, item.metricDefs).label;
    header.push(label);
    if (report.metrics.includes(`${PREVIOUS_PREFIX}${metric}`)) header.push(`${label} (period before)`);
  }
  const rows = report.rows.map((row) => {
    const cells: unknown[] = [formatDimensionKey(item.dimension ?? "", row.key)];
    for (const metric of metrics) {
      cells.push(round(row.values[report.metrics.indexOf(metric)] ?? 0));
      const previous = report.metrics.indexOf(`${PREVIOUS_PREFIX}${metric}`);
      if (previous >= 0) cells.push(round(row.values[previous] ?? 0));
    }
    return cells;
  });
  const csv = toCsv([header, ...rows]);
  saveBlob(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }), `${safeFileName(`${name} - ${period}`)}.csv`);
}
