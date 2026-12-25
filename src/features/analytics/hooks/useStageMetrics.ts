import { useMemo } from "react";
import { useHomeGa } from "@/features/analytics/hooks/useHomeGa";
import { useHomeSearchCountries, type HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import type { HomeMetric } from "@/features/analytics/hooks/useHomeSelection";
import type { HomeLive } from "@/features/analytics/hooks/useHomeLive";
import { isGoogleLinked, isGoogleOffered } from "@/features/analytics/lib/googleSource";
import { countriesUntil } from "@/features/analytics/lib/homeMetrics";
import { sumOf } from "@/features/analytics/lib/homeWeeks";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import { appsPath } from "@/features/integrations/lib/appsPath";
import { usePermissions } from "@/features/workspace/context";
import type { HomeDay } from "@/shared/types";

const SEARCH_PAGE = "/app/search-visibility";
const LAST_WEEK = "last 7 days";
const NO_COUNTRIES = new Map<string, number>();

export type StageMetric = {
  id: HomeMetric;
  name: string;
  logo: string | null;
  total: number | null;
  previous: number | null;
  previousNote?: string;
  span: string;
  unit: (count: number) => string;
  countries: Map<string, number>;
  days: { dates: string[]; values: number[] } | null;
  setupPath: string | null;
};

const plural = (one: string, many: string) => (count: number) => (count === 1 ? one : many);

export function useStageMetrics({
  workspaceId,
  day,
  online,
  search,
  hour,
  metric,
}: {
  workspaceId: string;
  day: HomeDay;
  online: HomeLive;
  search: HomeSearch;
  hour: number | null;
  metric: HomeMetric;
}): StageMetric[] {
  const { canAdmin } = usePermissions();
  const ga = useHomeGa(workspaceId);
  const clickCountries = useHomeSearchCountries(search.source, metric === "clicks");
  const visitorCountries = useMemo(() => countriesUntil(day, hour), [day, hour]);

  return useMemo(() => {
    const canShow = (kind: string) => isGoogleOffered(kind) && (canAdmin || isGoogleLinked(kind));
    const { weeks } = search;

    const metrics: StageMetric[] = [
      {
        id: "visitors",
        name: "Visitors",
        logo: "/brand-mark.png?v=2",
        total: day.visitors,
        previous: day.previousVisitors,
        previousNote: "Compared with yesterday up to this time",
        span: "today",
        unit: plural("visitor", "visitors"),
        countries: visitorCountries,
        days: null,
        setupPath: null,
      },
      {
        id: "live",
        name: "Online now",
        logo: null,
        total: online.total,
        previous: null,
        span: "now",
        unit: plural("person", "people"),
        countries: online.countries,
        days: null,
        setupPath: null,
      },
    ];

    if (canShow(search.source.kind)) {
      metrics.push({
        id: "clicks",
        name: "Google clicks",
        logo: "/brands/google-search-console.svg",
        total: weeks ? sumOf(weeks.clicks.now) : null,
        previous: weeks?.previousClicks ?? null,
        span: LAST_WEEK,
        unit: plural("click", "clicks"),
        countries: clickCountries ?? NO_COUNTRIES,
        days: weeks ? { dates: weeks.dates, values: weeks.clicks.now } : null,
        setupPath: isGoogleLinked(search.source.kind) ? null : SEARCH_PAGE,
      });
    }
    if (canShow(ga.source.kind)) {
      metrics.push({
        id: "ga",
        name: "GA4 users",
        logo: "/brands/google-analytics.svg",
        total: ga.report?.users ?? null,
        previous: ga.report?.previousUsers ?? null,
        span: LAST_WEEK,
        unit: plural("user", "users"),
        countries: ga.report?.countries ?? NO_COUNTRIES,
        days: ga.report ? { dates: ga.report.dates, values: ga.report.now } : null,
        setupPath: isGoogleLinked(ga.source.kind) ? null : appsPath(GA_APP_ID),
      });
    }
    return metrics;
  }, [canAdmin, search, ga.source.kind, ga.report, online, day, visitorCountries, clickCountries]);
}
