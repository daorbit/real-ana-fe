import { Meter } from "@/features/analytics/components/home/Meter";
import { num } from "@/shared/lib";
import type { SearchPositionBand } from "@/shared/types";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

const BAND_NAMES: Record<SearchPositionBand["band"], string> = {
  "1-3": "Top 3",
  "4-10": "Rest of page one",
  "11-20": "Page two",
  "21+": "Further back",
};

export function RankingBands({ bands }: { bands: SearchPositionBand[] }) {
  const highest = Math.max(1, ...bands.map((band) => band.queries));
  return (
    <ul className={classes.rank}>
      {bands.map(({ band, queries }) => (
        <li key={band}>
          <div>
            {BAND_NAMES[band]}
            <b>{num(queries)}</b>
          </div>
          <Meter share={queries / highest} />
        </li>
      ))}
    </ul>
  );
}
