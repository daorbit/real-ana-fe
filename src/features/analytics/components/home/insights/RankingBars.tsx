import { SearchWidgetNotice } from "@/features/searchConsole/widgets/SearchWidgetNotice";
import { useSearchInsightsData } from "@/features/searchConsole/widgets/useSearchWidgetData";
import type { SearchSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import { Meter } from "@/features/analytics/components/home/Meter";
import { weekSource } from "@/features/analytics/hooks/useHomeSearch";
import { num } from "@/shared/lib";
import type { SearchPositionBand } from "@/shared/types";
import type { BrickRow } from "@/shared/lib/brickRows";
import { Bricks } from "@/shared/ui/Bricks";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

const LOADING_ROWS: BrickRow[] = [{ height: 20 }, { height: 38 }, { height: 38 }, { height: 38 }, { height: 38 }];

const BAND_NAMES: Record<SearchPositionBand["band"], string> = {
  "1-3": "Top 3",
  "4-10": "Rest of page one",
  "11-20": "Page two",
  "21+": "Further back",
};

function Bands({ bands }: { bands: SearchPositionBand[] }) {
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

export function RankingBars({ source }: { source: SearchSource }) {
  const { data, loading, failure, retry } = useSearchInsightsData(weekSource(source));
  const bands = source.kind === "ready" && !failure ? data?.positionBands : undefined;
  const total = bands?.reduce((sum, band) => sum + band.queries, 0) ?? 0;

  return (
    <section>
      <h2>Google rankings</h2>
      {total > 0 && (
        <p>{total === 1 ? "Where your 1 search shows up" : `Where your ${num(total)} searches show up`}</p>
      )}
      {source.kind === "loading" || loading ? (
        <div className={classes.loading}>
          <Bricks rows={LOADING_ROWS} label="Loading Google rankings" />
        </div>
      ) : bands && total > 0 ? (
        <Bands bands={bands} />
      ) : (
        <SearchWidgetNotice source={source} failure={failure} empty={Boolean(bands)} onRetry={retry} />
      )}
    </section>
  );
}
