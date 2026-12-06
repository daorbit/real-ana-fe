import { num } from "@/shared/lib";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import {
  GA_REPORT_METRICS,
  formatDimensionKey,
  type GaReportMetric,
} from "@/features/googleAnalytics/board/gaReportCatalog";
import type { GaCatalogItem, GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaDataTable } from "@/features/googleAnalytics/board/panels/GaDataTable";
import { GaBreakdown } from "@/features/googleAnalytics/board/panels/GaBreakdown";

const SECONDARY: GaReportMetric[] = ["activeUsers", "sessions", "screenPageViews", "eventCount", "keyEvents"];

function tableMetrics(available: string[], metric: string): string[] {
  const others = SECONDARY.filter((m) => m !== metric && available.includes(m));
  return [metric, ...others].slice(0, 3);
}

const SIGNALS_DIMENSIONS = new Set(["userAgeBracket", "userGender"]);

function emptyCopy(item: GaCatalogItem, metricLabel: string) {
  if (item.dimension && SIGNALS_DIMENSIONS.has(item.dimension)) {
    return {
      emptyTitle: "Needs Google signals",
      emptyText: "Age and gender only show when Google signals is on in GA4 and enough people visit to keep them anonymous.",
    };
  }
  return {
    emptyTitle: `No ${item.keyLabel.toLowerCase()} data yet`,
    emptyText: `GA4 has no ${metricLabel.toLowerCase()} by ${item.keyLabel.toLowerCase()} for these dates. Try another metric or a longer range, or refresh later.`,
  };
}

export function GaReportPanel({
  item,
  metric,
  view,
  top,
}: {
  item: GaCatalogItem;
  metric: string | null;
  view: GaView;
  top: number | null;
}) {
  const { reports } = useGaBoard();
  const dimension = item.dimension ?? "";
  const report = reports.data?.reports[dimension];
  const selected = (metric ?? item.metric ?? "activeUsers") as GaReportMetric;
  const def = GA_REPORT_METRICS[selected];

  const index = report ? report.metrics.indexOf(selected) : -1;
  const sorted = report
    ? item.ordered
      ? report.rows
      : [...report.rows].sort((a, b) => (b.values[index] ?? 0) - (a.values[index] ?? 0))
    : [];
  const visible = sorted
    .filter((row) => !def.additive || (row.values[index] ?? 0) > 0)
    .slice(0, top ?? sorted.length);

  return (
    <GaPanelState
      loading={!report && reports.fetching}
      failure={report ? null : reports.failure}
      retry={reports.retry}
      retrying={reports.fetching}
      empty={!report || index < 0 || visible.length === 0}
      {...emptyCopy(item, def.label)}
    >
      {() => {
        if (!report) return null;
        const label = (key: string) => formatDimensionKey(dimension, key);
        if (view === "table") {
          const ids = tableMetrics(report.metrics, selected);
          return (
            <GaDataTable
              keyLabel={item.keyLabel}
              columns={ids.map((id) => {
                const m = GA_REPORT_METRICS[id as GaReportMetric];
                return { id, label: m?.label ?? id, format: m?.format ?? num };
              })}
              rows={visible.map((row) => ({
                key: row.key,
                label: label(row.key),
                values: ids.map((id) => row.values[report.metrics.indexOf(id)] ?? 0),
              }))}
              highlight={selected}
            />
          );
        }
        return (
          <GaBreakdown
            view={view}
            metricLabel={def.label}
            format={def.format}
            additive={def.additive}
            rows={visible.map((row) => ({ key: row.key, label: label(row.key), value: row.values[index] ?? 0 }))}
          />
        );
      }}
    </GaPanelState>
  );
}
