import type { SearchFilter, SearchFilterDimension } from "@/shared/types";
import { FILTER_FIELDS } from "./searchFilters";

const SEP = "~";

export function encodeUrlFilter(filter: SearchFilter): string {
  return [filter.dimension, filter.operator, filter.expression].join(SEP);
}

export function decodeUrlFilter(value: string): SearchFilter | null {
  const first = value.indexOf(SEP);
  const second = value.indexOf(SEP, first + 1);
  if (first < 0 || second < 0) return null;
  const dimension = value.slice(0, first) as SearchFilterDimension;
  const operator = value.slice(first + 1, second);
  const expression = value.slice(second + 1);
  const field = FILTER_FIELDS[dimension];
  if (!field || !expression) return null;
  const op = field.operators.find((o) => o.value === operator);
  return op ? { dimension, operator: op.value, expression } : null;
}

export function sameFilter(a: SearchFilter, b: SearchFilter): boolean {
  return a.dimension === b.dimension && a.operator === b.operator && a.expression === b.expression;
}
