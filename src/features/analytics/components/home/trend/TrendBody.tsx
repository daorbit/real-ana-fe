import { useMemo, useState } from "react";
import { SearchWidgetNotice } from "@/features/searchConsole/widgets/SearchWidgetNotice";
import { TrendChart } from "@/features/analytics/components/home/trend/TrendChart";
import { TrendTabs } from "@/features/analytics/components/home/trend/TrendTabs";
import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { homeTrends, isSearchTrend, type TrendId } from "@/features/analytics/lib/homeTrends";
import type { HomeWeek } from "@/shared/types";
import { Bricks } from "@/shared/ui/Bricks";
import classes from "@/features/analytics/components/home/trend/weekTrend.module.css";

const CHART_ROWS = [{ height: 274 }];

export function TrendBody({ week, search }: { week: HomeWeek; search: HomeSearch }) {
  const [picked, setPicked] = useState<TrendId>("visitors");
  const trends = useMemo(() => homeTrends(week, search), [week, search]);
  const trend = trends.find((entry) => entry.id === picked) ?? trends[0];
  const waiting = isSearchTrend(trend.id) && !search.weeks;

  return (
    <>
      <TrendTabs trends={trends} active={trend.id} onChoose={setPicked} />
      {waiting ? (
        <div className={classes.notice}>
          {search.loading ? (
            <Bricks rows={CHART_ROWS} label="Loading Google data" />
          ) : (
            <SearchWidgetNotice source={search.source} failure={search.failure} onRetry={search.retry} />
          )}
        </div>
      ) : (
        <TrendChart trend={trend} />
      )}
    </>
  );
}
