import { ArrivalRow } from "@/features/analytics/components/home/stage/ArrivalRow";
import { dayLabel } from "@/features/analytics/lib/homeWeeks";
import classes from "@/features/analytics/components/home/arrivals.module.css";

export function DayRows({ dates, values }: { dates: string[]; values: number[] }) {
  const highest = Math.max(0, ...values);

  return (
    <ul className={classes.rows}>
      {dates.map((date, i) => (
        <ArrivalRow key={date} label={dayLabel(date)} count={values[i]} highest={highest} />
      ))}
    </ul>
  );
}
