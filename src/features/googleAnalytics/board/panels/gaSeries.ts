import dayjs from "dayjs";
import type { GoogleAnalyticsOverview } from "@/shared/types";
import type { GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import type { GaPoint } from "@/features/googleAnalytics/board/panels/GaChartTip";

export type GaMultiPoint = { label: string; tip: string; raw: Record<string, number> } & Record<string, unknown>;

export function multiSeriesPoints(data: GoogleAnalyticsOverview, metrics: GaMetricKey[]): GaMultiPoint[] {
  const peaks = Object.fromEntries(metrics.map((m) => [m, Math.max(0, ...data.daily.map((d) => d[m] ?? 0))]));
  return data.daily.map((day) => {
    const raw = Object.fromEntries(metrics.map((m) => [m, day[m] ?? 0]));
    const scaled = Object.fromEntries(metrics.map((m) => [m, peaks[m] ? (raw[m] / peaks[m]) * 100 : 0]));
    return { label: dayjs(day.date).format("MMM D"), tip: dayjs(day.date).format("ddd, MMM D, YYYY"), raw, ...scaled };
  });
}

export function seriesPoints(data: GoogleAnalyticsOverview, metric: GaMetricKey): GaPoint[] {
  const previous = data.previousDaily ?? [];
  return data.daily.map((day, i) => ({
    label: dayjs(day.date).format("MMM D"),
    tip: dayjs(day.date).format("ddd, MMM D, YYYY"),
    value: day[metric] ?? 0,
    previous: previous[i]?.[metric],
  }));
}
