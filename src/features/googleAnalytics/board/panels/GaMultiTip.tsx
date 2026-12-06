import { GA_METRICS, gaMetricName, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import type { GaMultiPoint } from "@/features/googleAnalytics/board/panels/gaSeries";
import { metricTone } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export function GaMultiTip({
  active,
  payload,
  metrics,
}: {
  active?: boolean;
  payload?: { payload: GaMultiPoint }[];
  metrics: GaMetricKey[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className={classes.tooltip}>
      <span className={classes.tooltipLabel}>{point.tip}</span>
      {metrics.map((key) => (
        <span key={key} className={classes.tipRow} data-tone={metricTone(key)}>
          <span className={classes.tipName}>{gaMetricName(key)}</span>
          <span className={classes.tooltipValue}>{GA_METRICS[key].format(point.raw[key] ?? 0)}</span>
        </span>
      ))}
    </div>
  );
}
