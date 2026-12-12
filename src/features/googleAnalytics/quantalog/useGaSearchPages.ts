import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetSearchBreakdownQuery } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { demoSearchBreakdown } from "@/features/demo/demoSearchConsole";
import { useSites } from "@/features/workspace/useSites";
import { useSearchEntitlements } from "@/features/searchConsole/useSearchEntitlements";
import { useSearchWidgetSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import type { GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";

const SEARCH_RANGES = [7, 28, 90, 180, 365];
const NO_SCOPE: string[] = [];
const PAGE_SIZE = 100;

export function searchDaysNear(days: number, maxDays: number): number {
  const allowed = SEARCH_RANGES.filter((range) => range <= maxDays);
  return allowed.reduce((best, range) => (Math.abs(range - days) < Math.abs(best - days) ? range : best), allowed[0] ?? 7);
}

export function useGaSearchPages(source: GaReadySource) {
  const { demo } = useDemo();
  const { sites } = useSites(source.workspaceId);
  const { maxDays } = useSearchEntitlements();
  const search = useSearchWidgetSource({ workspaceId: source.workspaceId, sites, siteScope: NO_SCOPE });
  const days = searchDaysNear(source.days, maxDays);
  const ready = search.kind === "ready";
  const query = useGetSearchBreakdownQuery(
    ready && !demo
      ? { workspaceId: source.workspaceId, siteId: search.siteId, dimension: "page", days, type: "web", page: 1, pageSize: PAGE_SIZE, sort: "clicks" }
      : skipToken,
  );
  const sample = useMemo(() => (demo ? demoSearchBreakdown("page", days) : null), [demo, days]);
  const data = sample ?? query.currentData;
  return {
    search,
    days,
    data,
    loading: search.kind === "loading" || (ready && !data && query.isFetching),
    failed: ready && !data && query.isError,
    fetching: query.isFetching,
    retry: () => void query.refetch(),
  };
}
