import dayjs from "dayjs";
import { GA_METRICS, gaMetricName, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import type { GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaLineChart } from "@/features/googleAnalytics/board/panels/GaLineChart";
import { GaColumnChart } from "@/features/googleAnalytics/board/panels/GaColumnChart";
import { GaDataTable } from "@/features/googleAnalytics/board/panels/GaDataTable";
import { GaSeriesLegend } from "@/features/googleAnalytics/board/panels/GaSeriesLegend";
import { seriesPoints } from "@/features/googleAnalytics/board/panels/gaSeries";
import { metricTone, toneColor } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

const TABLE_KEYS: GaMetricKey[] = ["users", "sessions", "views"];

export function GaTimePanel({ metric, metricName, view }: { metric: string | null; metricName: string; view: GaView }) {
  const { source } = useGaBoard();
  const { data, loading, fetching, failure, retry } = useGaOverviewData(source);
  const key = (metric ?? "sessions") as GaMetricKey;
  const def = GA_METRICS[key] ?? GA_METRICS.sessions;
  const empty = Boolean(data && data.daily.every((d) => !d[key]));

  return (
    <GaPanelState
      loading={loading || !data}
      failure={failure}
      retry={retry}
      retrying={fetching}
      empty={empty}
      emptyTitle={`No ${metricName.toLowerCase()} yet`}
      emptyText={`GA4 has no ${metricName.toLowerCase()} for any day in these dates. Try a longer range, or refresh once visits come in.`}
    >
      {() => {
        if (!data) return null;
        if (view === "table") {
          const keys = [key, ...TABLE_KEYS.filter((k) => k !== key)].slice(0, 3);
          return (
            <GaDataTable
              keyLabel="Date"
              columns={keys.map((k) => ({ id: k, label: gaMetricName(k), format: GA_METRICS[k].format }))}
              rows={[...data.daily].reverse().map((d) => ({
                key: d.date,
                label: dayjs(d.date).format("ddd, MMM D"),
                values: keys.map((k) => d[k]),
              }))}
              highlight={key}
            />
          );
        }
        const points = seriesPoints(data, key);
        const tone = metricTone(key);
        if (view === "columns") return <GaColumnChart data={points} format={def.format} color={toneColor(tone)} />;
        return (
          <div className={classes.series}>
            <GaSeriesLegend label={metricName} tone={tone} />
            <GaLineChart data={points} format={def.format} color={toneColor(tone)} />
          </div>
        );
      }}
    </GaPanelState>
  );
}
