import { useMemo } from "react";
import { VisitNote } from "@/features/analytics/components/home/stage/VisitNote";
import type { HomeSelection } from "@/features/analytics/hooks/useHomeSelection";
import { isCountry } from "@/features/analytics/lib/homeMetrics";
import { visitedInHour } from "@/features/analytics/lib/visitText";
import type { HomeDay } from "@/shared/types";

type Options = {
  day: HomeDay;
  selection: HomeSelection;
  liveCountries: Map<string, number>;
};

export function useStageNote({ day, selection, liveCountries }: Options) {
  const { metric, hour, visit } = selection;

  return useMemo(() => {
    if (metric === "live") return { note: null, pulses: [...liveCountries.keys()] };
    if (metric !== "visitors") return { note: null, pulses: [] };

    const arrivals = hour === null ? [] : day.hours.filter((cell) => cell.hour === hour);
    const shown = visit ?? (hour === null ? undefined : day.latest.find((entry) => visitedInHour(entry, hour)));
    const others = visit ? 0 : arrivals.reduce((sum, cell) => sum + cell.visitors, 0) - 1;

    return {
      note:
        shown && isCountry(shown.country)
          ? { code: shown.country, body: <VisitNote visit={shown} others={others} /> }
          : null,
      pulses: visit ? [visit.country] : arrivals.map((cell) => cell.country),
    };
  }, [metric, hour, visit, day, liveCountries]);
}
