import { useCallback, useRef, type ReactNode } from "react";
import { SearchWidgetsProvider } from "@/features/searchConsole/widgets/SearchWidgetsProvider";
import { HomeBreakdown } from "@/features/analytics/components/home/breakdown/HomeBreakdown";
import { LatestVisitors } from "@/features/analytics/components/home/breakdown/LatestVisitors";
import { WeekInsights } from "@/features/analytics/components/home/insights/WeekInsights";
import { HomePreview } from "@/features/analytics/components/home/preview/HomePreview";
import { HomeStage } from "@/features/analytics/components/home/stage/HomeStage";
import { WeekTrend } from "@/features/analytics/components/home/trend/WeekTrend";
import type { HomeLive } from "@/features/analytics/hooks/useHomeLive";
import { useHomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { useHomeSelection } from "@/features/analytics/hooks/useHomeSelection";
import { motionOff } from "@/shared/lib/motion";
import type { HomeDay, HomeVisit, Site } from "@/shared/types";
import classes from "@/features/analytics/components/home/homeBoard.module.css";

type Props = {
  workspaceId: string;
  day: HomeDay;
  online: HomeLive;
  sites: Site[];
  empty: boolean;
  live: boolean;
  onlineNow: ReactNode;
  onLiveEnd: () => void;
};

export function HomeBoard({ workspaceId, day, online, sites, empty, live, onlineNow, onLiveEnd }: Props) {
  const search = useHomeSearch(workspaceId, sites);
  const selection = useHomeSelection(day, live, onLiveEnd);
  const stage = useRef<HTMLElement>(null);
  const { chooseVisit } = selection;

  const showVisit = useCallback(
    (visit: HomeVisit) => {
      chooseVisit(visit);
      stage.current?.scrollIntoView({ block: "start", behavior: motionOff() ? "auto" : "smooth" });
    },
    [chooseVisit],
  );

  return (
    <SearchWidgetsProvider>
      <div className={classes.board}>
        <HomeStage
          ref={stage}
          workspaceId={workspaceId}
          day={day}
          online={online}
          onlineNow={onlineNow}
          search={search}
          selection={selection}
        />
        {empty ? (
          <HomePreview />
        ) : (
          <>
            <WeekTrend workspaceId={workspaceId} search={search} />
            <div className={`${classes.card} ${classes.duo}`}>
              <HomeBreakdown day={day} search={search} />
              <LatestVisitors visits={day.latest} online={online.visitorIds} onChoose={showVisit} />
            </div>
            <WeekInsights workspaceId={workspaceId} search={search} />
          </>
        )}
      </div>
    </SearchWidgetsProvider>
  );
}
