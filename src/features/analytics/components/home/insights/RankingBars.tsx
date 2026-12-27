import { SearchWidgetNotice } from "@/features/searchConsole/widgets/SearchWidgetNotice";
import { useSearchInsightsData } from "@/features/searchConsole/widgets/useSearchWidgetData";
import type { SearchSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import { RankingBands } from "@/features/analytics/components/home/insights/RankingBands";
import { RankingsPreview } from "@/features/analytics/components/home/preview/RankingsPreview";
import { weekSource } from "@/features/analytics/hooks/useHomeSearch";
import { num } from "@/shared/lib";
import type { BrickRow } from "@/shared/lib/brickRows";
import { Bricks } from "@/shared/ui/Bricks";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

const LOADING_ROWS: BrickRow[] = [{ height: 20 }, { height: 38 }, { height: 38 }, { height: 38 }, { height: 38 }];

export function RankingBars({ source }: { source: SearchSource }) {
  const { data, loading, failure, retry } = useSearchInsightsData(weekSource(source));
  const bands = source.kind === "ready" && !failure ? data?.positionBands : undefined;
  const total = bands?.reduce((sum, band) => sum + band.queries, 0) ?? 0;

  if (source.kind === "connect") return <RankingsPreview />;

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
        <RankingBands bands={bands} />
      ) : (
        <SearchWidgetNotice source={source} failure={failure} empty={Boolean(bands)} onRetry={retry} />
      )}
    </section>
  );
}
