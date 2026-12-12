import type { GoogleAnalyticsReport, SearchBreakdownRow } from "@/shared/types";
import type { RevenueRow } from "@/features/revenue/types";

export type GaRevenueJoinRow = { key: string; sessions: number; leads: number; customers: number; revenue: number };
export type GaSearchJoinRow = { key: string; sessions: number; clicks: number; impressions: number; position: number | null };

const SESSIONS = "sessions";

export function sessionsBy(report: GoogleAnalyticsReport | undefined, keyOf: (key: string) => string): Map<string, number> {
  const totals = new Map<string, number>();
  if (!report) return totals;
  const index = report.metrics.indexOf(SESSIONS);
  if (index < 0) return totals;
  for (const row of report.rows) {
    const key = keyOf(row.key);
    totals.set(key, (totals.get(key) ?? 0) + (row.values[index] ?? 0));
  }
  return totals;
}

export function joinRevenue(sessions: Map<string, number>, rows: RevenueRow[], limit: number): GaRevenueJoinRow[] {
  const joined = new Map<string, GaRevenueJoinRow>();
  for (const [key, count] of sessions) joined.set(key, { key, sessions: count, leads: 0, customers: 0, revenue: 0 });
  for (const row of rows) {
    const current = joined.get(row.name) ?? { key: row.name, sessions: 0, leads: 0, customers: 0, revenue: 0 };
    joined.set(row.name, { ...current, leads: row.leads, customers: row.customers, revenue: row.revenue });
  }
  return [...joined.values()]
    .sort((a, b) => b.revenue - a.revenue || b.leads - a.leads || b.sessions - a.sessions)
    .slice(0, limit);
}

function pathOfUrl(url: string): string {
  try {
    return new URL(url).pathname.replace(/\/+$/, "") || "/";
  } catch {
    return url;
  }
}

export function joinSearch(sessions: Map<string, number>, rows: SearchBreakdownRow[], limit: number): GaSearchJoinRow[] {
  const joined = new Map<string, GaSearchJoinRow>();
  for (const row of rows) {
    const key = pathOfUrl(row.key);
    const current = joined.get(key);
    if (current) {
      joined.set(key, { ...current, clicks: current.clicks + row.clicks, impressions: current.impressions + row.impressions });
      continue;
    }
    joined.set(key, { key, sessions: sessions.get(key) ?? 0, clicks: row.clicks, impressions: row.impressions, position: row.position });
  }
  return [...joined.values()].sort((a, b) => b.clicks - a.clicks || b.sessions - a.sessions).slice(0, limit);
}
