import { DayRows } from "@/features/analytics/components/home/stage/DayRows";
import { HourRows } from "@/features/analytics/components/home/stage/HourRows";
import type { StageMetric } from "@/features/analytics/hooks/useStageMetrics";
import { num } from "@/shared/lib";
import type { HomeDay } from "@/shared/types";
import { PanelDrawer } from "@/shared/ui/PanelDrawer";
import classes from "@/features/analytics/components/home/arrivals.module.css";

type Props = {
  opened: boolean;
  onClose: () => void;
  day: HomeDay;
  metric: StageMetric;
  hour: number | null;
  onHour: (hour: number) => void;
};

export function ArrivalsDrawer({ opened, onClose, day, metric, hour, onHour }: Props) {
  const { days } = metric;
  const title = days ? `${metric.name} by day` : "Today by hour";
  const total = metric.total ?? 0;
  const summary = days
    ? `${num(total)} ${metric.unit(total)} in the last 7 days.`
    : "When today's visitors arrived. Click an hour to see the map at that time.";

  const showHour = (next: number) => {
    onClose();
    onHour(next);
  };

  return (
    <PanelDrawer
      opened={opened}
      onClose={onClose}
      ariaLabel={title}
      size={440}
      header={
        <div className={classes.head}>
          <h2>{title}</h2>
          <p>{summary}</p>
        </div>
      }
    >
      {days ? (
        <DayRows dates={days.dates} values={days.values} />
      ) : (
        <HourRows day={day} hour={hour} onChoose={showHour} />
      )}
    </PanelDrawer>
  );
}
