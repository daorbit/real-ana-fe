import { useCallback } from "react";
import { useUrlParams } from "@/shared/lib/useUrlParams";
import type { SearchType } from "@/shared/types";
import { RANGES, SEARCH_TYPE_OPTIONS } from "./searchMetrics";
import { resolveTab, type SearchConsoleTabId } from "./searchConsoleTabs";

const SEARCH_TYPES: readonly string[] = SEARCH_TYPE_OPTIONS.flatMap((g) => g.items.map((o) => o.value));

export const TAB_SCOPED_PARAMS = ["search", "sort", "device", "status", "reason"];

export function defaultSearchDays(maxDays: number) {
  return Math.min(28, maxDays);
}

export function resolveSearchDays(raw: string | null, maxDays: number) {
  const days = Number(raw);
  return RANGES.some((r) => Number(r.value) === days) && days <= maxDays ? days : defaultSearchDays(maxDays);
}

export function resolveSearchType(raw: string | null): SearchType {
  return raw && SEARCH_TYPES.includes(raw) ? (raw as SearchType) : "web";
}

export function useSearchViewParams(maxDays: number) {
  const { params, patch } = useUrlParams();
  const tab = resolveTab(params.get("tab"));
  const days = resolveSearchDays(params.get("days"), maxDays);
  const type = resolveSearchType(params.get("type"));
  const query = params.get("q");

  const setTab = useCallback(
    (next: SearchConsoleTabId) =>
      patch({
        tab: next === "overview" ? null : next,
        ...Object.fromEntries(TAB_SCOPED_PARAMS.map((k) => [k, null])),
      }),
    [patch],
  );

  const setDays = useCallback(
    (next: number) => patch({ days: next === defaultSearchDays(maxDays) ? null : String(next) }),
    [patch, maxDays],
  );

  const setType = useCallback(
    (next: SearchType, nextTab?: SearchConsoleTabId) =>
      patch({
        type: next === "web" ? null : next,
        ...(nextTab ? { tab: nextTab === "overview" ? null : nextTab } : {}),
      }),
    [patch],
  );

  const setQuery = useCallback((next: string | null) => patch({ q: next }), [patch]);

  return { tab, setTab, days, setDays, type, setType, query, setQuery };
}
