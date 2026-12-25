import { SearchWidgetNotice } from "@/features/searchConsole/widgets/SearchWidgetNotice";
import { useSearchPerformanceData } from "@/features/searchConsole/widgets/useSearchWidgetData";
import type { SearchSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import { BreakdownRow } from "@/features/analytics/components/home/breakdown/BreakdownRow";
import { weekSource } from "@/features/analytics/hooks/useHomeSearch";
import { brickRows } from "@/shared/lib/brickRows";
import { Bricks } from "@/shared/ui/Bricks";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

const MAX_ROWS = 6;
const LOADING_ROWS = brickRows(MAX_ROWS, 44);
const PAGE_ONE = 10;
const NEAR_PAGE_ONE = 13;
const PAGE_TWO = 20;

function placeText(place: number): string {
  if (place <= PAGE_ONE) return "On page one";
  if (place <= NEAR_PAGE_ONE) return "Nearly on page one";
  if (place <= PAGE_TWO) return "On page two";
  return "Further back";
}

export function SearchRows({ source }: { source: SearchSource }) {
  const { data, loading, failure, retry } = useSearchPerformanceData(weekSource(source));

  if (source.kind === "loading" || loading) {
    return (
      <div className={classes.loading}>
        <Bricks rows={LOADING_ROWS} label="Loading Google searches" />
      </div>
    );
  }
  if (source.kind !== "ready" || failure || !data) {
    return <SearchWidgetNotice source={source} failure={failure} onRetry={retry} />;
  }

  const rows = [...data.queries].sort((a, b) => b.clicks - a.clicks).slice(0, MAX_ROWS);
  if (!rows.length) return <SearchWidgetNotice empty />;

  return (
    <ul className={classes.rows}>
      {rows.map((row) => {
        const place = Math.max(1, Math.round(row.position));
        return (
          <BreakdownRow
            key={row.query}
            name={row.query}
            detail={placeText(place)}
            from={<em>Place {place}</em>}
            count={row.clicks}
            highest={rows[0].clicks}
            keepFrom
          />
        );
      })}
    </ul>
  );
}
