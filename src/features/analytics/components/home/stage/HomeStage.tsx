import { Suspense, useMemo, type ReactNode, type Ref } from "react";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { ChevronRight } from "lucide-react";
import { WorldCanvas } from "@/features/analytics/components/home/lazyHome";
import { ArrivalsDrawer } from "@/features/analytics/components/home/stage/ArrivalsDrawer";
import { CountryChips } from "@/features/analytics/components/home/stage/CountryChips";
import { ReplayControl } from "@/features/analytics/components/home/stage/ReplayControl";
import { StagePanel } from "@/features/analytics/components/home/stage/StagePanel";
import { useStageNote } from "@/features/analytics/components/home/stage/useStageNote";
import type { HomeLive } from "@/features/analytics/hooks/useHomeLive";
import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import type { HomeMetric, HomeSelection } from "@/features/analytics/hooks/useHomeSelection";
import { useStageMetrics } from "@/features/analytics/hooks/useStageMetrics";
import { countriesUntil, visitorsUntil } from "@/features/analytics/lib/homeMetrics";
import type { HomeDay } from "@/shared/types";
import board from "@/features/analytics/components/home/homeBoard.module.css";
import classes from "@/features/analytics/components/home/stage/homeStage.module.css";

type Props = {
  ref: Ref<HTMLElement>;
  workspaceId: string;
  day: HomeDay;
  online: HomeLive;
  onlineNow: ReactNode;
  search: HomeSearch;
  selection: HomeSelection;
};

export function HomeStage({ ref, workspaceId, day, online, onlineNow, search, selection }: Props) {
  const wide = !useMediaQuery("(max-width: 48em)", false, { getInitialValueInEffect: false });
  const { hour, playing, focus, chooseMetric, chooseHour, clearHour, chooseCountry, toggleReplay, focusOn } = selection;
  const metrics = useStageMetrics({ workspaceId, day, online, search, hour, metric: selection.metric });
  const selected = metrics.find((metric) => metric.id === selection.metric) ?? metrics[0];

  const [opened, { open, close }] = useDisclosure(false);
  const allDay = useMemo(() => countriesUntil(day, null), [day]);
  const { note, pulses } = useStageNote({ day, selection, liveCountries: online.countries });

  const switchMetric = (id: HomeMetric) => {
    chooseMetric(id);
    const next = metrics.find((metric) => metric.id === id)?.countries;
    if (focus.code && next?.size && !next.has(focus.code)) focusOn(null);
  };

  return (
    <section ref={ref} className={`${board.card} ${classes.stage}`} aria-label="Your visitors on the map">
      <div className={classes.map}>
        <StagePanel
          metrics={metrics}
          selected={selected}
          hour={hour}
          reached={visitorsUntil(day, hour)}
          onlineNow={onlineNow}
          onChoose={switchMetric}
        />
        <Suspense fallback={<div className={classes.wait} aria-hidden />}>
          <WorldCanvas
            counts={selected.countries}
            live={selected.id === "live"}
            pulses={pulses}
            note={note}
            wide={wide}
            focus={focus.code}
            focusKey={focus.key}
            onFocus={focusOn}
          />
        </Suspense>
        {!selected.days && (
          <ReplayControl
            hour={hour}
            playing={playing}
            disabled={day.hours.length === 0}
            onToggle={toggleReplay}
            onClear={clearHour}
          />
        )}
      </div>
      <div className={classes.places}>
        <CountryChips
          countries={selected.id === "visitors" ? allDay : selected.countries}
          focus={focus.code}
          onChoose={chooseCountry}
        />
        <button type="button" className={classes.breakdown} aria-haspopup="dialog" onClick={open}>
          {selected.days ? "Day by day" : "Today by hour"}
          <ChevronRight size={15} aria-hidden />
        </button>
      </div>
      <ArrivalsDrawer
        opened={opened}
        onClose={close}
        day={day}
        metric={selected}
        hour={hour}
        onHour={chooseHour}
      />
    </section>
  );
}
