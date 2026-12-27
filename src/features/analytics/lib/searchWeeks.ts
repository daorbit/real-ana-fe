import { sumOf, weeksOf } from "@/features/analytics/lib/homeWeeks";
import type { SearchPerformance } from "@/shared/types";

export const WEEK_DAYS = 7;

export function searchWeeks(data: SearchPerformance) {
  const clicks = weeksOf(data.daily, data.endDate, (day) => day.clicks);
  const impressions = weeksOf(data.daily, data.endDate, (day) => day.impressions);
  const twoWeeks = data.days >= WEEK_DAYS * 2;
  return {
    dates: clicks.dates,
    clicks: { now: clicks.now, before: twoWeeks ? clicks.before : null },
    impressions: { now: impressions.now, before: twoWeeks ? impressions.before : null },
    previousClicks: twoWeeks ? sumOf(clicks.before) : (data.previous?.clicks ?? null),
    previousImpressions: twoWeeks ? sumOf(impressions.before) : (data.previous?.impressions ?? null),
  };
}
