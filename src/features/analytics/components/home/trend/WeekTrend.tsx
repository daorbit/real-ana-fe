import { TrendBody } from "@/features/analytics/components/home/trend/TrendBody";
import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { useHomeWeek } from "@/features/analytics/hooks/useHomeWeek";
import { useReached } from "@/shared/hooks/useReached";
import { Brick } from "@/shared/ui/Bricks";
import { ErrorState } from "@/shared/ui/ErrorState";
import board from "@/features/analytics/components/home/homeBoard.module.css";
import classes from "@/features/analytics/components/home/trend/weekTrend.module.css";

const CARD_HEIGHT = 390;

export function WeekTrend({ workspaceId, search }: { workspaceId: string; search: HomeSearch }) {
  const { ref, reached } = useReached<HTMLElement>();
  const { week, failed, retry } = useHomeWeek(workspaceId, reached);

  return (
    <section ref={ref} aria-label="This week">
      {week ? (
        <div className={`${board.card} ${classes.card}`}>
          <TrendBody week={week} search={search} />
        </div>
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
