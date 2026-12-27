import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetSearchBreakdownQuery } from "@/app/store";
import { ALL_SITES } from "@/features/analytics/lib/siteScope";
import { WEEK_DAYS, searchWeeks } from "@/features/analytics/lib/searchWeeks";
import { useDemo } from "@/features/demo/context";
import { demoSearchBreakdown } from "@/features/demo/demoSearchConsole";
import { useSearchPerformanceData } from "@/features/searchConsole/widgets/useSearchWidgetData";
import { useSearchWidgetSource, type SearchSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import { alpha3ToAlpha2 } from "@/shared/lib/countryCodes";
import type { Site } from "@/shared/types";

const TWO_WEEK_RANGE = "30d";
const COUNTRY_ROWS = 100;

export function weekSource(source: SearchSource): SearchSource {
  return source.kind === "ready" ? { ...source, days: WEEK_DAYS } : source;
}

export function useHomeSearch(workspaceId: string, sites: Site[]) {
  const source = useSearchWidgetSource({ workspaceId, sites, siteScope: ALL_SITES, range: TWO_WEEK_RANGE });
  const { data, loading, failure, retry } = useSearchPerformanceData(source);

  const weeks = useMemo(() => (data ? searchWeeks(data) : null), [data]);

  return { source, weeks, loading: source.kind === "loading" || loading, failure, retry };
}

export type HomeSearch = Omit<ReturnType<typeof useHomeSearch>, "retry"> & { retry: () => void };

export function useHomeSearchCountries(source: SearchSource, enabled: boolean): Map<string, number> | null {
  const { demo } = useDemo();
  const { currentData } = useGetSearchBreakdownQuery(
    source.kind === "ready" && enabled && !demo
      ? {
          workspaceId: source.workspaceId,
          siteId: source.siteId,
          dimension: "country",
          days: WEEK_DAYS,
          type: "web",
          page: 1,
          pageSize: COUNTRY_ROWS,
          sort: "clicks",
        }
      : skipToken,
  );
  const sample = useMemo(() => (demo && enabled ? demoSearchBreakdown("country", WEEK_DAYS) : null), [demo, enabled]);
  const rows = (sample ?? currentData)?.rows;

  return useMemo(
    () =>
      rows
        ? new Map(rows.filter((row) => row.clicks > 0).map((row) => [alpha3ToAlpha2(row.key), row.clicks]))
        : null,
    [rows],
  );
}
