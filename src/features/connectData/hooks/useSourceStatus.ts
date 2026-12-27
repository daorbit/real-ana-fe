import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetGoogleAnalyticsStatusQuery, useGetSearchConsoleStatusQuery } from "@/app/store";
import { ALL_SITES } from "@/features/analytics/lib/siteScope";
import { SOURCES, type SourceId } from "@/features/connectData/lib/sources";
import { useDemo } from "@/features/demo/context";
import { useGaWidgetSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { useSearchWidgetSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import { propertyLabel } from "@/features/searchConsole/searchMetrics";
import { isSiteVerified } from "@/features/workspace/setupState";
import type { Site } from "@/shared/types";

const SHOWS_WIDGETS = new Set(["ready", "reconnect", "error"]);

export function useSourceStatus(workspaceId: string | undefined, sites: Site[]) {
  const { demo } = useDemo();
  const args = demo || !workspaceId ? skipToken : workspaceId;
  const gaQuery = useGetGoogleAnalyticsStatusQuery(args);
  const searchQuery = useGetSearchConsoleStatusQuery(args);
  const ga = useGaWidgetSource({ workspaceId });
  const search = useSearchWidgetSource({ workspaceId, sites, siteScope: ALL_SITES });
  const liveSite = sites.find(isSiteVerified);

  const gaDetail = ga.kind === "ready" ? ga.propertyName : null;
  const searchDetail = search.kind === "ready" ? propertyLabel(search.propertyUrl) : null;
  const scriptDetail = liveSite ? liveSite.domain || liveSite.name : null;
  const gaOffered = ga.kind !== "not-configured";
  const searchOffered = search.kind !== "not-configured";

  const connected = useMemo(() => {
    const found = new Map<SourceId, string>();
    if (gaDetail) found.set("google-analytics", gaDetail);
    if (searchDetail) found.set("search-console", searchDetail);
    if (scriptDetail) found.set("script", scriptDetail);
    return found;
  }, [gaDetail, searchDetail, scriptDetail]);

  const offered = useMemo(
    () =>
      SOURCES.filter(({ id }) => {
        if (id === "google-analytics") return gaOffered;
        return id === "search-console" ? searchOffered : true;
      }),
    [gaOffered, searchOffered],
  );

  return {
    loading: ga.kind === "loading" || search.kind === "loading",
    connected,
    offered,
    showsGa: SHOWS_WIDGETS.has(ga.kind),
    showsSearch: SHOWS_WIDGETS.has(search.kind),
    gaEmail: gaQuery.data?.serviceAccountEmail ?? "",
    searchEmail: searchQuery.data?.serviceAccountEmail ?? "",
    retrying: gaQuery.isFetching || searchQuery.isFetching,
    retry: () => {
      if (gaQuery.isError) void gaQuery.refetch();
      if (searchQuery.isError) void searchQuery.refetch();
    },
  };
}

export type SourceStatus = ReturnType<typeof useSourceStatus>;
