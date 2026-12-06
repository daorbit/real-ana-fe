import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export type GaPoint = { label: string; tip: string; value: number; previous?: number };

export const GA_AXIS_TICK = { fontSize: 11, fill: "var(--muted)" };

export function GaChartTip({
  active,
  payload,
  format,
}: {
  active?: boolean;
  payload?: { payload: GaPoint }[];
  format: (value: number) => string;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className={classes.tooltip}>
      <span className={classes.tooltipLabel}>{point.tip}</span>
      <span className={classes.tooltipValue}>{format(point.value)}</span>
      {typeof point.previous === "number" && (
        <span className={classes.tooltipLabel}>Previous period: {format(point.previous)}</span>
      )}
    </div>
  );
}
