import { skipToken } from "@reduxjs/toolkit/query";
import { useGetGoogleAnalyticsStatusQuery } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { demoGoogleAnalyticsStatus } from "@/features/demo/demoGoogleAnalytics";
import { gaDaysFor } from "@/features/googleAnalytics/gaMetrics";
import { rangeDays, rangeLabel, type GaDateRange } from "@/features/googleAnalytics/range/gaDateRange";

export type GaSource =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "not-configured" }
  | { kind: "connect" }
  | { kind: "reconnect"; message: string }
  | { kind: "choose" }
  | {
      kind: "ready";
      workspaceId: string;
      days: number;
      start?: string;
      end?: string;
      period: string;
      propertyName: string;
      propertyId: string;
      filter?: string;
    };

export type GaSourceInput = { workspaceId?: string; range?: string; dates?: GaDateRange; filter?: string };

function periodOf(range: string | undefined, dates: GaDateRange | undefined) {
  if (dates) return { days: rangeDays(dates), start: dates.start, end: dates.end, period: rangeLabel(dates) };
  const days = gaDaysFor(range);
  return { days, period: `Last ${days} days` };
}

export function useGaWidgetSource({ workspaceId, range, dates, filter }: GaSourceInput): GaSource {
  const { demo } = useDemo();
  const { data: realStatus, isLoading, isError } = useGetGoogleAnalyticsStatusQuery(
    demo || !workspaceId ? skipToken : workspaceId,
  );
  const status = demo ? demoGoogleAnalyticsStatus() : realStatus;

  if (!workspaceId || (!demo && isLoading)) return { kind: "loading" };
  if (isError || !status) return { kind: "error" };
  if (!status.configured) return { kind: "not-configured" };
  if (!status.connected || !status.connection) return { kind: "connect" };
  if (status.connection.status !== "active") return { kind: "reconnect", message: status.connection.statusMessage };
  if (!status.connection.propertyId) return { kind: "choose" };

  return {
    kind: "ready",
    workspaceId,
    ...periodOf(range, dates),
    propertyName: status.connection.propertyName || status.connection.propertyId,
    propertyId: status.connection.propertyId,
    ...(filter ? { filter } : {}),
  };
}
