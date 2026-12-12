import { percentDelta } from "@/shared/lib/format";
import { StatDelta } from "@/shared/ui/stat/StatDelta";
import { pickableRow } from "@/features/googleAnalytics/board/panels/pickableRow";
import classes from "@/features/googleAnalytics/board/panels/gaRankList.module.css";

export type GaRankRow = { key: string; label: string; value: number; previous: number | null };

export function GaRankList({
  rows,
  keyLabel,
  metricLabel,
  format,
  compare,
  inverse,
  onPick,
}: {
  rows: GaRankRow[];
  keyLabel: string;
  metricLabel: string;
  format: (value: number) => string;
  compare: boolean;
  inverse?: boolean;
  onPick?: (key: string) => void;
}) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className={classes.list} data-compare={compare || undefined}>
      <div className={classes.head}>
        <span className={classes.headKey}>{keyLabel}</span>
        <span className={classes.headMetric}>{metricLabel}</span>
      </div>
      <ol className={classes.rows}>
        {rows.map((row) => (
          <li key={row.key} className={classes.row} title={row.key} {...pickableRow(row.key, row.label, onPick)}>
            <span className={classes.label}>{row.label}</span>
            <span className={classes.value}>{format(row.value)}</span>
            {compare && (
              <span className={classes.delta}>
                <StatDelta delta={row.previous === null ? null : percentDelta(row.value, row.previous)} inverse={inverse} />
              </span>
            )}
            <progress className={classes.bar} max={max} value={row.value} />
          </li>
        ))}
      </ol>
    </div>
  );
}
