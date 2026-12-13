import { useMemo } from "react";
import { useUrlParams } from "@/shared/lib/useUrlParams";
import type { SearchFilter, SearchType } from "@/shared/types";
import { addFilter, fieldAllowed } from "./searchFilters";
import { decodeUrlFilter, encodeUrlFilter, sameFilter } from "./urlFilters";

const FILTER_KEY = "f";

export type SearchFiltersState = ReturnType<typeof useSearchFilters>;

export function useSearchFilters(type: SearchType) {
  const { params, patch } = useUrlParams();
  const raw = params.getAll(FILTER_KEY).join("\n");

  const all = useMemo(
    () => (raw ? raw.split("\n").flatMap((v) => decodeUrlFilter(v) ?? []) : []),
    [raw],
  );
  const filters = useMemo(() => all.filter((f) => fieldAllowed(f.dimension, type)), [all, type]);
  const write = (next: SearchFilter[]) => patch({ [FILTER_KEY]: next.map(encodeUrlFilter) });

  return {
    filters,
    request: filters.length ? filters : undefined,
    add: (next: SearchFilter) => write(addFilter(all, next)),
    remove: (target: SearchFilter) => write(all.filter((f) => !sameFilter(f, target))),
    clear: () => write([]),
  };
}
