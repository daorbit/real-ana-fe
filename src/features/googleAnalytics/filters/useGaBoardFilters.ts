import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { decodeFilters, encodeFilters } from "@/features/googleAnalytics/lib/gaFilterCodec";
import { filterLabel } from "@/features/googleAnalytics/filters/gaFilterDimensions";
import type { GaCustomFilter, GaField } from "@/features/googleAnalytics/lib/gaCustomReport";

export const GA_BOARD_FILTER_LIMIT = 5;
const PARAM = "filter";

export type GaBoardFilter = GaCustomFilter & { field: GaField };

function sameFilter(a: GaBoardFilter, b: GaBoardFilter): boolean {
  return a.field.id === b.field.id && a.op === b.op && a.value === b.value;
}

export function useGaBoardFilters() {
  const [params, setParams] = useSearchParams();
  const encoded = params.get(PARAM) ?? "";
  const filters = useMemo(() => decodeFilters(encoded, filterLabel), [encoded]);

  const update = useCallback(
    (change: (current: GaBoardFilter[]) => GaBoardFilter[]) =>
      setParams(
        (current) => {
          const next = change(decodeFilters(current.get(PARAM) ?? "", filterLabel)).slice(0, GA_BOARD_FILTER_LIMIT);
          const copy = new URLSearchParams(current);
          const value = encodeFilters(next);
          if (value) copy.set(PARAM, value);
          else copy.delete(PARAM);
          return copy;
        },
        { replace: true },
      ),
    [setParams],
  );

  const add = useCallback(
    (filter: GaBoardFilter) => update((current) => (current.some((f) => sameFilter(f, filter)) ? current : [...current, filter])),
    [update],
  );
  const filterBy = useCallback(
    (dimension: string, value: string) => add({ field: { id: dimension, label: filterLabel(dimension) }, op: "eq", value }),
    [add],
  );
  const remove = useCallback((index: number) => update((current) => current.filter((_, i) => i !== index)), [update]);
  const clear = useCallback(() => update(() => []), [update]);

  return { filters, encoded: encodeFilters(filters), add, filterBy, remove, clear };
}
