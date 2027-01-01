import dayjs from "dayjs";
import type { GoogleAnalyticsOverview } from "@/shared/types";
import type { GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import type { GaPoint } from "@/features/googleAnalytics/board/panels/GaChartTip";

export function seriesPoints(data: GoogleAnalyticsOverview, metric: GaMetricKey): GaPoint[] {
  const previous = data.previousDaily ?? [];
  return data.daily.map((day, i) => ({
    label: dayjs(day.date).format("MMM D"),
    tip: dayjs(day.date).format("ddd, MMM D, YYYY"),
    value: day[metric] ?? 0,
    previous: previous[i]?.[metric],
  }));
}
