import type { Currency } from "@/shared/lib/currency";

export type RevenueDays = 30 | 90 | 365;

export type RevenueDimension = "channels" | "campaigns" | "pages";

export type RevenueRow = {
  name: string;
  leads: number;
  won: number;
  customers: number;
  revenue: number;
};

export type RevenueTotals = {
  revenue: number;
  formPayments: number;
  invoices: number;
  unattributed: number;
  leads: number;
  won: number;
  customers: number;
  revenuePerLead: number;
};

export type WorkspaceRevenue = {
  days: RevenueDays;
  since: string;
  until: string;
  currency: Currency;
  invoicingOn: boolean;
  truncated: boolean;
  totals: RevenueTotals;
  channels: RevenueRow[];
  campaigns: RevenueRow[];
  pages: RevenueRow[];
  unconverted: { currency: string; amount: number }[];
};
