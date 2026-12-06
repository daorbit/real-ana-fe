import { num } from "@/shared/lib";
import { useGaRealtimeData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { formatDimensionKey } from "@/features/googleAnalytics/board/gaReportCatalog";
import type { GaCatalogItem, GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaDataTable } from "@/features/googleAnalytics/board/panels/GaDataTable";
import { GaBreakdown } from "@/features/googleAnalytics/board/panels/GaBreakdown";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

const COLUMNS = [{ id: "activeUsers", label: "Active users", format: num }];

export function GaRealtimePanel({ item, view, top }: { item: GaCatalogItem; view: GaView; top: number | null }) {
  const { source } = useGaBoard();
  const { data, loading, fetching, failure, retry } = useGaRealtimeData(source);
  const buckets = data ? (data[item.live ?? "pages"] ?? []) : [];
  const dimension = item.live === "devices" ? "deviceCategory" : "";
  const rows = buckets
    .slice(0, top ?? buckets.length)
    .map((b) => ({ key: b.key, label: formatDimensionKey(dimension, b.key), value: b.count }));

  return (
    <GaPanelState
      loading={loading || !data}
      failure={failure}
      retry={retry}
      retrying={fetching}
      empty={view !== "number" && rows.length === 0}
      emptyTitle="Nobody on your site right now"
      emptyText="No one has visited in the last 30 minutes. Refresh to check again."
    >
      {() => {
        if (!data) return null;
        if (view === "table") {
          return (
            <GaDataTable
              keyLabel={item.keyLabel}
              columns={COLUMNS}
              rows={rows.map((r) => ({ key: r.key, label: r.label, values: [r.value] }))}
            />
          );
        }
        if (view === "number") {
          return (
            <div className={classes.live}>
              <div className={classes.kpiRow}>
                <span className={classes.liveDot} />
                <span className={classes.liveValue}>{num(data.activeUsers)}</span>
              </div>
              <span className={classes.kpiNote}>Active users in the last 30 minutes</span>
              <ul className={classes.liveList}>
                {rows.map((r) => (
                  <li key={r.key} className={classes.liveRow}>
                    <span className={classes.keyText}>{r.label}</span>
                    <span className={classes.liveCount}>{num(r.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        }
        return <GaBreakdown view={view} metricLabel="Active users" format={num} additive rows={rows} />;
      }}
    </GaPanelState>
  );
}
