import { BusyHours } from "@/features/analytics/components/home/insights/BusyHours";
import { DeviceSplit } from "@/features/analytics/components/home/insights/DeviceSplit";
import { RankingBars } from "@/features/analytics/components/home/insights/RankingBars";
import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { useHomeWeek } from "@/features/analytics/hooks/useHomeWeek";
import { isGoogleOffered } from "@/features/analytics/lib/googleSource";
import { useReached } from "@/shared/hooks/useReached";
import { Brick } from "@/shared/ui/Bricks";
import board from "@/features/analytics/components/home/homeBoard.module.css";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

const CARD_HEIGHT = 400;

export function WeekInsights({ workspaceId, search }: { workspaceId: string; search: HomeSearch }) {
  const { ref, reached } = useReached<HTMLDivElement>();
  const { week, failed } = useHomeWeek(workspaceId, reached);
  const offered = isGoogleOffered(search.source.kind);

  return (
    <div ref={ref} className={classes.reach}>
      {week && (
        <div className={`${board.card} ${classes.panels}`} data-panels={offered ? 3 : 2}>
          <BusyHours week={week} />
          <DeviceSplit week={week} />
          {offered && <RankingBars source={search.source} />}
        </div>
      )}
      {!week && !failed && <Brick height={CARD_HEIGHT} />}
    </div>
  );
}
