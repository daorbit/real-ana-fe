import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import {
  PREVIOUS_PREFIX,
  changeText,
  formatDimensionKey,
  reportMetricDef,
  type GaReportMetric,
} from "@/features/googleAnalytics/board/gaReportCatalog";
import { reportKeyOf, type GaCatalogItem, type GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaDataTable } from "@/features/googleAnalytics/board/panels/GaDataTable";
import { GaBreakdown } from "@/features/googleAnalytics/board/panels/GaBreakdown";
import { GaRankList } from "@/features/googleAnalytics/board/panels/GaRankList";
import { GaMapBreakdown } from "@/features/googleAnalytics/board/panels/GaMapBreakdown";

const INVERSE = new Set<string>(["advertiserAdCostPerKeyEvent", "advertiserAdCostPerClick"]);

const SECONDARY: GaReportMetric[] = ["activeUsers", "sessions", "screenPageViews", "eventCount", "keyEvents"];

function tableMetrics(item: GaCatalogItem, available: string[], metric: string): string[] {
  const candidates = item.report ? item.metrics : SECONDARY;
  const others = candidates.filter((m) => m !== metric && available.includes(m));
  return [metric, ...others].slice(0, item.custom ? 6 : item.report ? 4 : 3);
}

function change(current: number, previous: number): number {
  if (!previous) return current ? Infinity : 0;
  return ((current - previous) / previous) * 100;
}

const SIGNALS_DIMENSIONS = new Set(["userAgeBracket", "userGender"]);

function emptyCopy(item: GaCatalogItem, metricLabel: string, error?: string) {
  if (error) return { emptyTitle: "GA4 can't run this report", emptyText: error };
  if (item.custom && !item.report) {
    return { emptyTitle: "Pick what to show", emptyText: "Choose at least one dimension and one metric." };
  }
  if (item.where || item.group === "Conversions") {
    return {
      emptyTitle: "Nothing matched yet",
      emptyText: item.where
        ? `GA4 has no ${metricLabel.toLowerCase()} for these dates where ${item.where}. Try a longer range, or refresh later.`
        : item.description,
    };
  }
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
  const { reports, filterBy } = useGaBoard();
  const dimension = item.dimension ?? "";
  const onPick = filterBy && dimension && !item.ordered ? (key: string) => filterBy(dimension, key) : undefined;
  const report = reports.data?.reports[reportKeyOf(item)];
  const selected = metric && (!item.custom || item.metrics.includes(metric)) ? metric : (item.metric ?? "activeUsers");
  const def = reportMetricDef(selected, item.metricDefs);

  const index = report ? report.metrics.indexOf(selected) : -1;
  const previousIndex = report ? report.metrics.indexOf(`${PREVIOUS_PREFIX}${selected}`) : -1;
  const compare = previousIndex >= 0;
  const sorted = report
    ? item.ordered
      ? report.rows
      : [...report.rows].sort((a, b) => (b.values[index] ?? 0) - (a.values[index] ?? 0))
    : [];
  const visible = sorted
    .filter((row) => !def.additive || (row.values[index] ?? 0) > 0 || (row.values[previousIndex] ?? 0) > 0)
    .slice(0, item.ordered ? sorted.length : (top ?? sorted.length));

  return (
    <GaPanelState
      loading={!report && reports.fetching}
      failure={report ? null : reports.failure}
      retry={reports.retry}
      retrying={reports.fetching}
      empty={!report || index < 0 || visible.length === 0}
      {...emptyCopy(item, def.label, report?.error)}
    >
      {() => {
        if (!report) return null;
        const label = (key: string) => formatDimensionKey(dimension, key);
        if (view === "list" || view === "map") {
          const rankRow = (row: (typeof sorted)[number]) => ({
            key: row.key,
            label: label(row.key),
            value: row.values[index] ?? 0,
            previous: compare ? (row.values[previousIndex] ?? 0) : null,
          });
          const rows = visible.map(rankRow);
          const shared = { keyLabel: item.keyLabel, metricLabel: def.label, format: def.format, compare };
          if (view === "map") return <GaMapBreakdown {...shared} rows={rows} allRows={sorted.map(rankRow)} onPick={onPick} />;
          return <GaRankList {...shared} rows={rows} inverse={INVERSE.has(selected)} onPick={onPick} />;
        }
        if (view === "table" && item.compare) {
          return (
            <GaDataTable
              keyLabel={item.keyLabel}
              columns={[
                { id: selected, label: def.label, format: def.format },
                { id: "previous", label: "Before", format: def.format },
                { id: "change", label: "Change", format: changeText },
              ]}
              rows={visible.map((row) => {
                const current = row.values[index] ?? 0;
                const previous = row.values[previousIndex] ?? 0;
                return { key: row.key, label: label(row.key), values: [current, previous, change(current, previous)] };
              })}
              highlight={selected}
              onPick={onPick}
            />
          );
        }
        if (view === "table") {
          const ids = tableMetrics(item, report.metrics, selected);
          return (
            <GaDataTable
              keyLabel={item.keyLabel}
              columns={ids.map((id) => {
                const m = reportMetricDef(id, item.metricDefs);
                return { id, label: m.label, format: m.format };
              })}
              rows={visible.map((row) => ({
                key: row.key,
                label: label(row.key),
                values: ids.map((id) => row.values[report.metrics.indexOf(id)] ?? 0),
              }))}
              highlight={selected}
              onPick={onPick}
            />
          );
        }
        return (
          <GaBreakdown
            view={view}
            metricLabel={def.label}
            format={def.format}
            additive={def.additive}
            onPick={onPick}
            rows={visible.map((row) => ({ key: row.key, label: label(row.key), value: row.values[index] ?? 0 }))}
          />
        );
      }}
    </GaPanelState>
  );
}
