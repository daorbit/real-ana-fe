import type { BaseQueryApi } from "@reduxjs/toolkit/query";
import type { AppBaseQuery, ExtraOptions, Result } from "@/features/integrations/lib/serviceClient";
import type { GoogleAnalyticsReports } from "@/shared/types";

export const GA_REPORTS_ENDPOINT = "getGoogleAnalyticsReports";

export type GaReportsArgs = {
  workspaceId: string;
  days: number;
  start?: string;
  end?: string;
  dims: string;
  filter?: string;
  refresh?: boolean;
};

type CacheEntry = { endpointName?: string; originalArgs?: unknown; data?: unknown };

function keysOf(dims: string): string[] {
  return dims.split(",").filter(Boolean);
}

function sameRange(a: GaReportsArgs, b: GaReportsArgs): boolean {
  return (
    a.workspaceId === b.workspaceId &&
    a.days === b.days &&
    a.start === b.start &&
    a.end === b.end &&
    (a.filter ?? "") === (b.filter ?? "")
  );
}

export function gaReportsCacheKey({ workspaceId, days, start, end, filter }: GaReportsArgs) {
  return { workspaceId, days, start, end, ...(filter ? { filter } : {}) };
}

export function missingReportKeys(dims: string, data: GoogleAnalyticsReports | undefined): string[] {
  return keysOf(dims).filter((key) => !data?.reports[key]);
}

function cachedReports(state: unknown, args: GaReportsArgs): GoogleAnalyticsReports | undefined {
  const queries = (state as { api?: { queries?: Record<string, CacheEntry | undefined> } }).api?.queries ?? {};
  for (const entry of Object.values(queries)) {
    if (entry?.endpointName !== GA_REPORTS_ENDPOINT || !entry.data || !entry.originalArgs) continue;
    if (sameRange(entry.originalArgs as GaReportsArgs, args)) return entry.data as GoogleAnalyticsReports;
  }
  return undefined;
}

export function mergeGaReports(current: GoogleAnalyticsReports, incoming: GoogleAnalyticsReports): GoogleAnalyticsReports | void {
  if (current.propertyId !== incoming.propertyId) return incoming;
  Object.assign(current.reports, incoming.reports);
  current.fetchedAt = incoming.fetchedAt;
}

export async function gaReportsQuery(
  args: GaReportsArgs,
  queryApi: BaseQueryApi,
  extra: ExtraOptions,
  baseQuery: AppBaseQuery,
): Promise<Result<GoogleAnalyticsReports>> {
  const missing = args.refresh ? [] : missingReportKeys(args.dims, cachedReports(queryApi.getState(), args));
  const dims = missing.length > 0 ? missing.join(",") : args.dims;
  const { workspaceId, days, start, end, filter, refresh } = args;
  const result = await baseQuery(
    {
      url: `/api/workspaces/${workspaceId}/google-analytics/reports`,
      params: { days, start, end, dims, filter: filter || undefined, refresh: refresh ? 1 : undefined },
    },
    queryApi,
    extra,
  );
  if (result.error) return { error: result.error };
  const data = result.data as GoogleAnalyticsReports;
  const reports = { ...data.reports };
  for (const key of keysOf(dims)) reports[key] ??= { dimension: key, metrics: [], rows: [] };
  return { data: { ...data, reports } };
}
