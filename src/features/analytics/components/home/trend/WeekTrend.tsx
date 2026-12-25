import { useMemo, useState } from "react";
import { SearchWidgetNotice } from "@/features/searchConsole/widgets/SearchWidgetNotice";
import { TrendChart } from "@/features/analytics/components/home/trend/TrendChart";
import { TrendTabs } from "@/features/analytics/components/home/trend/TrendTabs";
import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { useHomeWeek } from "@/features/analytics/hooks/useHomeWeek";
import { homeTrends, isSearchTrend, type TrendId } from "@/features/analytics/lib/homeTrends";
import { useReached } from "@/shared/hooks/useReached";
import type { HomeWeek } from "@/shared/types";
import { Brick, Bricks } from "@/shared/ui/Bricks";
import { ErrorState } from "@/shared/ui/ErrorState";
import board from "@/features/analytics/components/home/homeBoard.module.css";
import classes from "@/features/analytics/components/home/trend/weekTrend.module.css";

const CARD_HEIGHT = 390;
const CHART_ROWS = [{ height: 274 }];

function TrendCard({ week, search }: { week: HomeWeek; search: HomeSearch }) {
  const [picked, setPicked] = useState<TrendId>("visitors");
  const trends = useMemo(() => homeTrends(week, search), [week, search]);
  const trend = trends.find((entry) => entry.id === picked) ?? trends[0];
  const waiting = isSearchTrend(trend.id) && !search.weeks;

  return (
    <div className={`${board.card} ${classes.card}`}>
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
    </div>
  );
}

export function WeekTrend({ workspaceId, search }: { workspaceId: string; search: HomeSearch }) {
  const { ref, reached } = useReached<HTMLElement>();
  const { week, failed, retry } = useHomeWeek(workspaceId, reached);

  return (
    <section ref={ref} aria-label="This week">
      {week ? (
        <TrendCard week={week} search={search} />
      ) : failed ? (
        <div className={board.card}>
          <ErrorState compact title="Couldn't load this week" onRetry={retry} />
        </div>
      ) : (
        <Brick height={CARD_HEIGHT} />
      )}
    </section>
  );
}
