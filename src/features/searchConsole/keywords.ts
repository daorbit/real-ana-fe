import type { SearchTrackedKeyword } from "@/shared/types";
import { METRIC_BY_KEY, metricChange, type MetricChange } from "./searchMetrics";

const MAX_KEYWORD_LENGTH = 100;

export function normalizeKeyword(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim().slice(0, MAX_KEYWORD_LENGTH);
}

export function keywordChange(keyword: SearchTrackedKeyword): MetricChange | null {
  return metricChange(METRIC_BY_KEY.position, keyword.position, keyword.previousPosition);
}

export function sparkPath(points: Array<number | null>, width: number, height: number): string {
  const values = points.filter((p): p is number => p !== null);
  if (values.length < 2) return "";
  const best = Math.min(...values);
  const worst = Math.max(...values);
  const span = worst - best || 1;
  const step = points.length > 1 ? width / (points.length - 1) : 0;
  let path = "";
  let drawing = false;
  points.forEach((value, i) => {
    if (value === null) {
      drawing = false;
      return;
    }
    const x = (i * step).toFixed(1);
    const y = (((value - best) / span) * (height - 4) + 2).toFixed(1);
    path += `${drawing ? "L" : "M"}${x} ${y} `;
    drawing = true;
  });
  return path.trim();
}
