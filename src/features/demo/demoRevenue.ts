import type { RevenueDays, RevenueRow, WorkspaceRevenue } from "@/features/revenue/types";

const DAY_MS = 24 * 60 * 60 * 1000;

function scaled(rows: RevenueRow[], factor: number): RevenueRow[] {
  return rows.map((row) => ({
    name: row.name,
    leads: Math.round(row.leads * factor),
    won: Math.round(row.won * factor),
    customers: Math.round(row.customers * factor),
    revenue: Math.round(row.revenue * factor),
  }));
}

const CHANNELS: RevenueRow[] = [
  { name: "Google", leads: 84, won: 19, customers: 17, revenue: 41_250_000 },
  { name: "Instagram", leads: 61, won: 11, customers: 9, revenue: 18_600_000 },
  { name: "Direct", leads: 37, won: 8, customers: 7, revenue: 14_900_000 },
  { name: "LinkedIn", leads: 22, won: 6, customers: 5, revenue: 12_400_000 },
  { name: "Email", leads: 18, won: 4, customers: 4, revenue: 6_300_000 },
  { name: "Not tracked", leads: 9, won: 1, customers: 1, revenue: 900_000 },
];

const CAMPAIGNS: RevenueRow[] = [
  { name: "diwali-sale", leads: 46, won: 12, customers: 11, revenue: 22_800_000 },
  { name: "brand-search", leads: 39, won: 9, customers: 8, revenue: 19_100_000 },
  { name: "reels-oct", leads: 33, won: 5, customers: 4, revenue: 7_200_000 },
  { name: "newsletter-weekly", leads: 18, won: 4, customers: 4, revenue: 6_300_000 },
];

const PAGES: RevenueRow[] = [
  { name: "/pricing", leads: 58, won: 17, customers: 15, revenue: 38_700_000 },
  { name: "/", leads: 71, won: 13, customers: 11, revenue: 24_100_000 },
  { name: "/services/web-design", leads: 44, won: 9, customers: 8, revenue: 17_800_000 },
  { name: "/contact", leads: 39, won: 7, customers: 6, revenue: 9_400_000 },
  { name: "/blog/seo-checklist", leads: 19, won: 3, customers: 3, revenue: 4_350_000 },
];

export function demoRevenue(days: RevenueDays): WorkspaceRevenue {
  const factor = days / 30;
  const channels = scaled(CHANNELS, factor);
  const sum = (key: keyof Omit<RevenueRow, "name">) => channels.reduce((total, row) => total + row[key], 0);
  const attributed = sum("revenue");
  const unattributed = Math.round(3_200_000 * factor);
  const formPayments = Math.round(attributed * 0.35);
  const until = new Date();
  return {
    days,
    since: new Date(until.getTime() - days * DAY_MS).toISOString(),
    until: until.toISOString(),
    currency: "INR",
    invoicingOn: true,
    truncated: false,
    totals: {
      revenue: attributed + unattributed,
      formPayments,
      invoices: attributed - formPayments + unattributed,
      unattributed,
      leads: sum("leads"),
      won: sum("won"),
      customers: sum("customers"),
      revenuePerLead: Math.round(attributed / Math.max(1, sum("leads"))),
    },
    channels,
    campaigns: scaled(CAMPAIGNS, factor),
    pages: scaled(PAGES, factor),
    unconverted: [],
  };
}
