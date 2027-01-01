import { useState } from "react";
import { GA_METRICS, gaMetricName, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaLineChart } from "@/features/googleAnalytics/board/panels/GaLineChart";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaSeriesLegend } from "@/features/googleAnalytics/board/panels/GaSeriesLegend";
import { seriesPoints } from "@/features/googleAnalytics/board/panels/gaSeries";
import { GaHeroTile } from "@/features/googleAnalytics/hero/GaHeroTile";
import classes from "@/features/googleAnalytics/hero/gaHero.module.css";

const TILES: GaMetricKey[] = ["users", "sessions", "views", "avgSessionDuration", "keyEvents"];

export function GaHero({ numbersOnly = false }: { numbersOnly?: boolean }) {
  const { source } = useGaBoard();
  const { data, loading, fetching, failure, retry } = useGaOverviewData(source);
  const [metric, setMetric] = useState<GaMetricKey>("users");
  const noVisits = Boolean(data && !data.totals.users && !data.totals.sessions && !data.totals.views);

  return (
    <section className={classes.hero} data-compact={numbersOnly || undefined} aria-label="Key numbers">
      <GaPanelState
        loading={loading || !data}
        failure={failure}
        retry={retry}
        retrying={fetching}
        empty={noVisits}
        emptyTitle="No visits yet"
        emptyText="GA4 recorded no visits for these dates. Check that the GA4 tag is on your site, then refresh."
      >
        {() => {
          if (!data) return null;
          return (
            <>
              <div className={classes.tiles} role="group" aria-label="Pick a number to chart">
                {TILES.map((key) => (
                  <GaHeroTile
                    key={key}
                    label={gaMetricName(key)}
                    value={GA_METRICS[key].format(data.totals[key])}
                    current={data.totals[key]}
                    previous={data.previous?.[key]}
                    active={!numbersOnly && key === metric}
                    onSelect={numbersOnly ? undefined : () => setMetric(key)}
                  />
                ))}
              </div>
              {!numbersOnly && (
                <div className={classes.chart}>
                  <GaSeriesLegend label={gaMetricName(metric)} />
                  <GaLineChart data={seriesPoints(data, metric)} format={GA_METRICS[metric].format} />
                </div>
              )}
            </>
          );
        }}
      </GaPanelState>
    </section>
  );
}
