import type { GaTone } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export function GaSeriesLegend({ label, tone }: { label: string; tone?: GaTone }) {
  return (
    <div className={classes.legend}>
      <span className={classes.legendItem}>
        <span className={classes.legendLine} data-tone={tone} />
        {label}
      </span>
      <span className={classes.legendItem}>
        <span className={classes.legendDash} />
        Previous period
      </span>
    </div>
  );
}
