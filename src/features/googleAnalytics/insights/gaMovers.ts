import { percentDelta } from "@/shared/lib/format";
import { PREVIOUS_PREFIX } from "@/features/googleAnalytics/board/gaReportCatalog";
import type { GoogleAnalyticsReports } from "@/shared/types";

type MoverSource = { dimension: string; label: string; metric: string; unit: string };

const SOURCES: MoverSource[] = [
  { dimension: "sessionDefaultChannelGroup", label: "Channel", metric: "sessions", unit: "sessions" },
  { dimension: "landingPage", label: "Landing page", metric: "sessions", unit: "sessions" },
  { dimension: "country", label: "Country", metric: "activeUsers", unit: "users" },
];

export const GA_INSIGHT_DIMENSIONS = SOURCES.map((s) => s.dimension);

const MIN_COUNT = 5;
const MIN_SHARE = 0.02;
const MAX_MOVERS = 4;

export type GaMover = {
  dimension: string;
  dimensionLabel: string;
  key: string;
  current: number;
  previous: number;
  change: number | null;
  unit: string;
};

function moversOf(reports: GoogleAnalyticsReports, source: MoverSource): GaMover[] {
  const report = reports.reports[source.dimension];
  if (!report) return [];
  const now = report.metrics.indexOf(source.metric);
  const before = report.metrics.indexOf(`${PREVIOUS_PREFIX}${source.metric}`);
  if (now < 0 || before < 0) return [];
  const total = report.rows.reduce((sum, row) => sum + (row.values[now] ?? 0), 0);
  const previousTotal = report.rows.reduce((sum, row) => sum + (row.values[before] ?? 0), 0);
  if (!previousTotal) return [];
  const floor = Math.max(MIN_COUNT, total * MIN_SHARE);
  return report.rows.flatMap((row) => {
    const current = row.values[now] ?? 0;
    const previous = row.values[before] ?? 0;
    if (row.key === "(not set)" || Math.max(current, previous) < floor || current === previous) return [];
    return [
      {
        dimension: source.dimension,
        dimensionLabel: source.label,
        key: row.key,
        current,
        previous,
        change: percentDelta(current, previous),
        unit: source.unit,
      },
    ];
  });
}

export function hasPreviousData(reports: GoogleAnalyticsReports | undefined): boolean {
  if (!reports) return true;
  return SOURCES.some(({ dimension, metric }) => {
    const report = reports.reports[dimension];
    const before = report ? report.metrics.indexOf(`${PREVIOUS_PREFIX}${metric}`) : -1;
    return before >= 0 && report.rows.some((row) => (row.values[before] ?? 0) > 0);
  });
}

export function findMovers(reports: GoogleAnalyticsReports | undefined): GaMover[] {
  if (!reports) return [];
  const all = SOURCES.flatMap((source) => moversOf(reports, source));
  const byImpact = (a: GaMover, b: GaMover) => Math.abs(b.current - b.previous) - Math.abs(a.current - a.previous);
  const ups = all.filter((m) => m.current > m.previous).sort(byImpact);
  const downs = all.filter((m) => m.current < m.previous).sort(byImpact);
  const picked: GaMover[] = [];
  while (picked.length < MAX_MOVERS && (ups.length || downs.length)) {
    const next = picked.length % 2 === 0 ? (ups.shift() ?? downs.shift()) : (downs.shift() ?? ups.shift());
    if (next) picked.push(next);
  }
  return picked.sort(byImpact);
}
