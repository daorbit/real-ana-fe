import { num } from "@/shared/lib";
import { formatMoney, type Currency } from "@/shared/lib/currency";
import type { GaRevenueJoinRow, GaSearchJoinRow } from "@/features/googleAnalytics/quantalog/gaJoin";

const ROWS_IN_QUESTION = 6;

export function revenueQuestion(rows: GaRevenueJoinRow[], keyLabel: string, period: string, currency: Currency): string | null {
  if (rows.length === 0) return null;
  const lines = rows
    .slice(0, ROWS_IN_QUESTION)
    .map((row) => `${row.key}: ${num(row.sessions)} sessions, ${num(row.leads)} leads, ${num(row.customers)} customers, ${formatMoney(row.revenue, currency)}`)
    .join("; ");
  return `Here is each ${keyLabel.toLowerCase()} on my site (${period}) with GA4 sessions, leads, customers and revenue. ${lines}. Which ones should I put more effort into, which are underperforming, and what should I try next?`;
}

export function searchQuestion(rows: GaSearchJoinRow[], searchDays: number): string | null {
  if (rows.length === 0) return null;
  const lines = rows
    .slice(0, ROWS_IN_QUESTION)
    .map((row) => `${row.key}: ${num(row.clicks)} Google clicks, ${num(row.impressions)} impressions, position ${row.position ? row.position.toFixed(1) : "unknown"}, ${num(row.sessions)} GA4 sessions`)
    .join("; ");
  return `These are my pages in Google Search over the last ${searchDays} days, with GA4 sessions beside them. ${lines}. Which pages should I improve first to get more clicks, and how?`;
}

export function summaryQuestion(sentences: string[], changes: string[], period: string): string {
  const changed = changes.length ? ` The biggest changes: ${changes.join("; ")}.` : "";
  return `My Google Analytics (${period}): ${sentences.join(" ")}${changed} What do these numbers mean for my business, and what should I do next?`;
}
