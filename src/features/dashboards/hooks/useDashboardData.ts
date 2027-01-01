import { useSites } from "@/features/workspace";
import { useStats, useLive, ALL_SITES } from "@/features/analytics";
import { rangeLong } from "@/features/dashboards/types";
import type { DashboardRange } from "@/features/dashboards/types";

export function useDashboardData(workspaceId: string | undefined, range: DashboardRange) {
  const siteScope = ALL_SITES;
  const { stats, refresh, refreshing, refetching, lastUpdated } = useStats(workspaceId, range, undefined, siteScope);
  const { live, livePages, liveCountries, audience, isFetching: liveFetching, refetch: refetchLive } = useLive(
    workspaceId,
    undefined,
    siteScope,
  );
  const { sites } = useSites(workspaceId);

  const widgetData = {
    stats,
    live,
    livePages,
    liveCountries,
    audience,
    sites,
    siteScope,
    workspaceId,
    trafficTitle: `Traffic — ${rangeLong(range)}`,
    range,
  };

  return { widgetData, sites, siteScope, refresh, refreshing, refetching, lastUpdated, refetchLive, liveFetching };
}
