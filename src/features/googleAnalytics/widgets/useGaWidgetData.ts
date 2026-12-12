import { useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { skipToken } from "@reduxjs/toolkit/query";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";
import {
  api,
  type AppDispatch,
  useGetGoogleAnalyticsOverviewQuery,
  useGetGoogleAnalyticsRealtimeQuery,
  useGetGoogleAnalyticsReportsQuery,
} from "@/app/store";
import { useDemo } from "@/features/demo/context";
import {
  demoGoogleAnalyticsOverview,
  demoGoogleAnalyticsRealtime,
  demoGoogleAnalyticsReports,
} from "@/features/demo/demoGoogleAnalytics";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { missingReportKeys } from "@/features/googleAnalytics/lib/gaReportsQuery";

export type GaFailure = { kind: "upgrade" | "error"; message: string };

function failureMessage(status: unknown, message: string | undefined): string {
  if (message) return message;
  if (status === "FETCH_ERROR") return "Quantalog couldn't be reached. Check your connection and try again.";
  if (status === "TIMEOUT_ERROR") return "Google took too long to answer. Try again in a moment.";
  if (status === 401 || status === 403) return "Quantalog can't read this property. Check that its email still has Viewer access in GA4.";
  if (status === 429) return "Google's hourly limit for this property is used up. Try again later.";
  return "Google didn't respond. Try again in a moment.";
}

function failureOf(error: FetchBaseQueryError | SerializedError | undefined): GaFailure | null {
  if (!error) return null;
  const status = "status" in error ? error.status : null;
  const message = "data" in error ? (error.data as { error?: string } | undefined)?.error : undefined;
  if (status === 402) return { kind: "upgrade", message: message ?? "Your plan doesn't include Google Analytics data." };
  return { kind: "error", message: failureMessage(status, message) };
}

const FRESH = { subscribe: false, forceRefetch: true } as const;

function filterArg(source: GaSource): { filter?: string } {
  return source.kind === "ready" && source.filter ? { filter: source.filter } : {};
}

function safeRetry(active: boolean, refetch: () => unknown) {
  return () => {
    if (active) refetch();
  };
}

export function useGaOverviewData(source: GaSource) {
  const { demo } = useDemo();
  const dispatch = useDispatch<AppDispatch>();
  const args =
    source.kind === "ready" && !demo
      ? { workspaceId: source.workspaceId, days: source.days, start: source.start, end: source.end, ...filterArg(source) }
      : skipToken;
  const { data: realData, isLoading, isFetching, error } = useGetGoogleAnalyticsOverviewQuery(args);
  const days = source.kind === "ready" ? source.days : 0;
  const sample = useMemo(() => (demo && days ? demoGoogleAnalyticsOverview(days) : null), [demo, days]);
  const data = sample ?? realData;
  return {
    data,
    loading: !sample && (isLoading || (isFetching && !data)),
    fetching: !sample && isFetching,
    failure: sample ? null : failureOf(error),
    retry: () => {
      if (args !== skipToken) dispatch(api.endpoints.getGoogleAnalyticsOverview.initiate({ ...args, refresh: true }, FRESH));
    },
  };
}

export function useGaReportsData(source: GaSource, dims: string) {
  const { demo } = useDemo();
  const dispatch = useDispatch<AppDispatch>();
  const args =
    source.kind === "ready" && !demo && dims
      ? { workspaceId: source.workspaceId, days: source.days, start: source.start, end: source.end, dims, ...filterArg(source) }
      : skipToken;
  const { data: realData, isLoading, isFetching, error, refetch } = useGetGoogleAnalyticsReportsQuery(args);
  const stillMissing = args !== skipToken && Boolean(realData) && missingReportKeys(dims, realData).length > 0;
  useEffect(() => {
    if (stillMissing && !isFetching && !error) refetch();
  }, [stillMissing, isFetching, error, refetch]);
  const days = source.kind === "ready" ? source.days : 0;
  const sample = useMemo(() => (demo && days ? demoGoogleAnalyticsReports(days, dims) : null), [demo, days, dims]);
  const data = sample ?? realData;
  return {
    data,
    fetching: !sample && (isLoading || isFetching),
    failure: sample ? null : failureOf(error),
    retry: () => {
      if (args !== skipToken) dispatch(api.endpoints.getGoogleAnalyticsReports.initiate({ ...args, refresh: true }, FRESH));
    },
  };
}

export function useGaRealtimeData(source: GaSource) {
  const { demo } = useDemo();
  const args = source.kind === "ready" && !demo ? source.workspaceId : skipToken;
  const { data: realData, isLoading, isFetching, error, refetch } = useGetGoogleAnalyticsRealtimeQuery(args);
  const ready = source.kind === "ready";
  const sample = useMemo(() => (demo && ready ? demoGoogleAnalyticsRealtime() : null), [demo, ready]);
  const data = sample ?? realData;
  return {
    data,
    loading: !sample && (isLoading || (isFetching && !data)),
    fetching: !sample && isFetching,
    failure: sample ? null : failureOf(error),
    retry: safeRetry(args !== skipToken, refetch),
  };
}
