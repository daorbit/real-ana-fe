import { UnstyledButton } from "@mantine/core";
import { percentDelta } from "@/shared/lib/format";
import { GA_METRICS, gaMetricName as label, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaLineChart } from "@/features/googleAnalytics/board/panels/GaLineChart";
import { GaMultiLineChart } from "@/features/googleAnalytics/board/panels/GaMultiLineChart";
import { GaSeriesLegend } from "@/features/googleAnalytics/board/panels/GaSeriesLegend";
import { multiSeriesPoints, seriesPoints } from "@/features/googleAnalytics/board/panels/gaSeries";
import { metricTone, toneColor } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

const STATS: GaMetricKey[] = ["users", "newUsers", "sessions", "views", "engagementRate", "avgSessionDuration", "keyEvents"];

function deltaText(delta: number | null): string {
  if (delta === null) return "";
  return `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${Math.abs(delta)}%`;
}

export function GaOverviewPanel({ metric, onMetric }: { metric: string | null; onMetric: (metric: string | null) => void }) {
  const { source } = useGaBoard();
  const { data, loading, fetching, failure, retry } = useGaOverviewData(source);
  const selected = STATS.includes(metric as GaMetricKey) ? (metric as GaMetricKey) : null;
  const noVisits = Boolean(data && data.totals.users === 0 && data.totals.sessions === 0 && data.totals.views === 0);

  return (
    <GaPanelState
      loading={loading || !data}
      failure={failure}
      retry={retry}
      retrying={fetching}
      empty={noVisits}
      emptyTitle="No visits yet"
      emptyText={`GA4 recorded no users or sessions for the selected dates. Check that the GA4 tag is on your site, then refresh.`}
    >
      {() => {
        if (!data) return null;
        return (
          <>
            <div className={classes.stats} role="group" aria-label="Key metrics">
              {STATS.map((key) => {
                const delta = percentDelta(data.totals[key], data.previous?.[key]);
                return (
                  <UnstyledButton
                    key={key}
                    aria-pressed={key === selected}
                    className={classes.stat}
                    data-active={key === selected || undefined}
                    data-dimmed={(selected !== null && key !== selected) || undefined}
                    data-tone={metricTone(key)}
                    onClick={() => onMetric(key === selected ? null : key)}
                  >
                    <span className={classes.statLabel}>{label(key)}</span>
                    <span className={classes.statRow}>
                      <span className={classes.statValue}>{GA_METRICS[key].format(data.totals[key])}</span>
                      {delta !== null && (
                        <span className={classes.statDelta} data-tone={delta >= 0 ? "up" : "down"}>
                          {deltaText(delta)}
                        </span>
                      )}
                    </span>
                  </UnstyledButton>
                );
              })}
            </div>
            <div className={classes.series}>
              {selected ? (
                <>
                  <GaSeriesLegend label={label(selected)} tone={metricTone(selected)} />
                  <GaLineChart
                    data={seriesPoints(data, selected)}
                    format={GA_METRICS[selected].format}
                    color={toneColor(metricTone(selected))}
                  />
                </>
              ) : (
                <>
                  <p className={classes.seriesNote}>
                    All metrics, each scaled to its own peak. Click a number to see it alone against the previous period.
                  </p>
                  <GaMultiLineChart data={multiSeriesPoints(data, STATS)} metrics={STATS} />
                </>
              )}
            </div>
          </>
        );
      }}
    </GaPanelState>
  );
}
