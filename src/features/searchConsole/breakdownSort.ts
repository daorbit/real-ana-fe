import type { SearchBreakdownSort } from "@/shared/types";

export type BreakdownSortState = { key: SearchBreakdownSort; desc: boolean };

const SORT_KEYS: readonly SearchBreakdownSort[] = ["key", "clicks", "change", "impressions", "ctr", "position", "views"];
const DEFAULT_SORT: BreakdownSortState = { key: "clicks", desc: true };

export function readSort(raw: string | null): BreakdownSortState {
  if (!raw) return DEFAULT_SORT;
  const [key, dir] = raw.split(".");
  return SORT_KEYS.includes(key as SearchBreakdownSort)
    ? { key: key as SearchBreakdownSort, desc: dir !== "asc" }
    : DEFAULT_SORT;
}

export function writeSort(sort: BreakdownSortState): string | null {
  if (sort.key === DEFAULT_SORT.key && sort.desc === DEFAULT_SORT.desc) return null;
  return `${sort.key}.${sort.desc ? "desc" : "asc"}`;
}
