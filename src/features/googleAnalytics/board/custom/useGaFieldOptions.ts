import { useEffect, useMemo } from "react";
import { useGetGoogleAnalyticsFieldsQuery } from "@/app/store/api";
import { notifyError } from "@/shared/lib/notify";
import { useDemo } from "@/features/demo/context";
import type { GoogleAnalyticsField } from "@/shared/types";
import type { GaField } from "@/features/googleAnalytics/lib/gaCustomReport";

export type GaFieldGroup = { group: string; items: { value: string; label: string }[] };

const NONE: GoogleAnalyticsField[] = [];

function grouped(fields: GoogleAnalyticsField[]): GaFieldGroup[] {
  const groups = new Map<string, GaFieldGroup["items"]>();
  for (const field of fields) {
    const group = field.custom ? "Your custom fields" : field.category;
    const items = groups.get(group) ?? [];
    items.push({ value: field.id, label: field.label });
    groups.set(group, items);
  }
  return [...groups].map(([group, items]) => ({ group, items })).sort((a, b) => Number(b.group === "Your custom fields") - Number(a.group === "Your custom fields"));
}

function lookup(fields: GoogleAnalyticsField[]): Map<string, GaField> {
  return new Map(fields.map((f) => [f.id, { id: f.id, label: f.label, ...(f.type ? { type: f.type } : {}) }]));
}

export function useGaFieldOptions(workspaceId: string) {
  const { demo } = useDemo();
  const query = useGetGoogleAnalyticsFieldsQuery(workspaceId, { skip: demo || !workspaceId });
  const dimensions = query.data?.dimensions ?? NONE;
  const metrics = query.data?.metrics ?? NONE;

  useEffect(() => {
    if (query.isError) notifyError(query.error, "Couldn't load your GA4 fields");
  }, [query.isError, query.error]);

  return useMemo(
    () => ({
      loading: query.isLoading,
      failed: query.isError,
      retry: query.refetch,
      dimensionGroups: grouped(dimensions),
      metricGroups: grouped(metrics),
      dimensionById: lookup(dimensions),
      metricById: lookup(metrics),
    }),
    [query.isLoading, query.isError, query.refetch, dimensions, metrics],
  );
}
