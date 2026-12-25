import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { isGoogleOffered } from "@/features/analytics/lib/googleSource";
import { sumOf } from "@/features/analytics/lib/homeWeeks";
import { compact, duration, num } from "@/shared/lib";
import type { HomeWeek, HomeWeekTotals } from "@/shared/types";

export type TrendId = "visitors" | "pageviews" | "visitMs" | "bounceRate" | "clicks" | "impressions";

export type HomeTrend = {
  id: TrendId;
  name: string;
  logo: string;
  scale: "count" | "time" | "percent";
  dates: string[];
  now: number[];
  before: number[] | null;
  total: number | null;
  previous: number | null;
  inverse: boolean;
};

const QUANTALOG_LOGO = "/brand-mark.png?v=2";
const SEARCH_LOGO = "/brands/google-search-console.svg";

const OWN_TRENDS: { id: keyof HomeWeekTotals; name: string; scale: HomeTrend["scale"] }[] = [
  { id: "visitors", name: "Visitors", scale: "count" },
  { id: "pageviews", name: "Pageviews", scale: "count" },
  { id: "visitMs", name: "Visit time", scale: "time" },
  { id: "bounceRate", name: "Bounce rate", scale: "percent" },
];

const SEARCH_TRENDS = [
  { id: "clicks", name: "Google clicks" },
  { id: "impressions", name: "Seen in Google" },
] as const;

export const isSearchTrend = (id: TrendId) => id === "clicks" || id === "impressions";

export function homeTrends(week: HomeWeek, search: HomeSearch): HomeTrend[] {
  const own = OWN_TRENDS.map(({ id, name, scale }): HomeTrend => ({
    id,
    name,
    scale,
    logo: QUANTALOG_LOGO,
    dates: week.days.map((day) => day.date),
    now: week.days.map((day) => day[id]),
    before: week.previousDays.map((day) => day[id]),
    total: week.totals[id],
    previous: week.previous[id],
    inverse: id === "bounceRate",
  }));
  if (!isGoogleOffered(search.source.kind)) return own;

  const { weeks } = search;
  const google = SEARCH_TRENDS.map(({ id, name }): HomeTrend => ({
    id,
    name,
    scale: "count",
    logo: SEARCH_LOGO,
    dates: weeks?.dates ?? [],
    now: weeks?.[id].now ?? [],
    before: weeks?.[id].before ?? null,
    total: weeks ? sumOf(weeks[id].now) : null,
    previous: (id === "clicks" ? weeks?.previousClicks : weeks?.previousImpressions) ?? null,
    inverse: false,
  }));
  return [...own, ...google];
}

export function trendValue(value: number, scale: HomeTrend["scale"]): string {
  if (scale === "time") return duration(value);
  if (scale === "percent") return `${Math.round(value)}%`;
  return num(value);
}

export function trendTick(value: number, scale: HomeTrend["scale"]): string {
  return scale === "count" ? compact(value) : trendValue(value, scale);
}
