import type { GoogleAnalyticsReport } from "@/shared/types";

const CUSTOM_PREFIX = "x~";
const DAY = 86_400_000;
const MAX_ROWS = 25;
const PLANS = ["Free", "Starter", "Pro"];

const PER_VISITOR: Record<string, number> = {
  activeUsers: 1,
  newUsers: 0.7,
  sessions: 1.38,
  screenPageViews: 3.1,
  eventCount: 9.4,
  keyEvents: 0.04,
};

type KeysOf = (dimension: string) => string[];

export function isDemoCustomReport(key: string): boolean {
  return key.startsWith(CUSTOM_PREFIX);
}

function datesFor(days: number): string[] {
  const now = Date.now();
  return Array.from({ length: days }, (_, i) =>
    new Date(now - (days - i) * DAY).toISOString().slice(0, 10).replaceAll("-", ""),
  );
}

function metricValue(metric: string, visitors: number, index: number): number {
  if (metric === "engagementRate") return 0.52 + ((index * 7) % 11) / 100;
  if (metric === "averageSessionDuration") return 120 + ((index * 37) % 90);
  return Math.round(visitors * (PER_VISITOR[metric] ?? 0.3));
}

function weightOf(dimension: string, index: number): number {
  return dimension === "date" ? 1 + Math.sin(index * 0.9) * 0.2 : Math.pow(0.62, index);
}

export function demoCustomReport(key: string, days: number, users: number, keysOf: KeysOf): GoogleAnalyticsReport {
  const [dims = "", metricList = "", sort = "m"] = key.slice(CUSTOM_PREFIX.length).split("~");
  const metrics = metricList.split(".").filter(Boolean);
  const axes = dims.split(".").map((dimension) => {
    const known = dimension === "date" ? datesFor(days) : keysOf(dimension);
    const keys = known.length ? known : PLANS;
    return keys.map((name, i) => ({ name, weight: weightOf(dimension, i) }));
  });
  const combined = axes.reduce((rows, axis) =>
    rows.flatMap((row) => axis.map((cell) => ({ name: `${row.name} / ${cell.name}`, weight: row.weight * cell.weight }))),
  );
  const total = combined.reduce((sum, row) => sum + row.weight, 0);
  const ordered = [...combined].sort((a, b) => (sort === "d" ? a.name.localeCompare(b.name) : b.weight - a.weight));
  return {
    dimension: key,
    metrics,
    rows: ordered.slice(0, dims === "date" ? days : MAX_ROWS).map((row, i) => ({
      key: row.name,
      values: metrics.map((metric) => metricValue(metric, (row.weight / total) * users, i)),
    })),
  };
}
