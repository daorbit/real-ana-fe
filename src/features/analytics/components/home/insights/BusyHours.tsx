import { Fragment, useMemo } from "react";
import { busyDays } from "@/features/analytics/lib/busyHours";
import { hourLabel } from "@/features/analytics/lib/homeWeeks";
import type { HomeWeek } from "@/shared/types";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

const HOUR_LABELS = [0, 6, 12, 18];

export function BusyHours({ week }: { week: HomeWeek }) {
  const { days, busiest } = useMemo(() => busyDays(week), [week]);
  const summary = busiest ? `Busiest from ${busiest}, last 7 days` : "No visits in the last 7 days";

  return (
    <section>
      <h2>When people visit</h2>
      <p>{summary}</p>
      <div className={classes.heat} role="img" aria-label={summary}>
        {days.map((day) => (
          <Fragment key={day.date}>
            <span>{day.name}</span>
            {day.cells.map((cell) => (
              <i key={cell.label} data-level={cell.level || undefined} title={cell.label} />
            ))}
          </Fragment>
        ))}
        <span />
        {HOUR_LABELS.map((hour) => (
          <span key={hour} className={classes.hour}>
            {hourLabel(hour)}
          </span>
        ))}
      </div>
    </section>
  );
}
