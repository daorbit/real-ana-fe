import { FlagImage } from "@/features/analytics/components/home/FlagImage";
import { ArrivalRow } from "@/features/analytics/components/home/stage/ArrivalRow";
import { arrivalsByHour } from "@/features/analytics/lib/homeMetrics";
import { hourLabel } from "@/features/analytics/lib/homeWeeks";
import { num } from "@/shared/lib";
import { countryShortName } from "@/shared/lib/countries";
import type { HomeDay } from "@/shared/types";
import classes from "@/features/analytics/components/home/arrivals.module.css";

const MAX_FLAGS = 5;

type Props = { day: HomeDay; hour: number | null; onChoose: (hour: number) => void };

export function HourRows({ day, hour, onChoose }: Props) {
  const rows = arrivalsByHour(day);
  const highest = Math.max(0, ...rows.map((row) => row.visitors));
  if (!rows.length) return <p className={classes.empty}>No visitors yet today.</p>;

  return (
    <ul className={classes.rows}>
      {rows.map((row) => (
        <ArrivalRow
          key={row.hour}
          label={hourLabel(row.hour)}
          count={row.visitors}
          highest={highest}
          selected={row.hour === hour}
          onClick={() => onChoose(row.hour)}
          detail={row.countries.slice(0, MAX_FLAGS).map(({ country, visitors }) => (
            <span key={country} title={countryShortName(country)}>
              <FlagImage code={country} />
              {num(visitors)}
            </span>
          ))}
        />
      ))}
    </ul>
  );
}
