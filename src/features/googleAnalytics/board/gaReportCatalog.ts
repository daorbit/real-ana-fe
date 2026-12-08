import { compact, duration, num, ratio } from "@/shared/lib";

export type GaReportMetric =
  | "activeUsers"
  | "newUsers"
  | "sessions"
  | "screenPageViews"
  | "engagementRate"
  | "averageSessionDuration"
  | "eventCount"
  | "keyEvents"
  | "userEngagementDuration"
  | "purchaseRevenue"
  | "transactions"
  | "averagePurchaseRevenue"
  | "itemsViewed"
  | "itemsAddedToCart"
  | "itemsPurchased"
  | "itemRevenue"
  | "advertiserAdCost"
  | "totalRevenue"
  | "returnOnAdSpend";

export type GaReportMetricDef = {
  label: string;
  format: (value: number) => string;
  additive: boolean;
};

const count = (value: number) => (value >= 100_000 ? compact(value) : num(Math.round(value)));
const money = (value: number) =>
  value >= 1_000_000 ? compact(value) : value.toLocaleString(undefined, { maximumFractionDigits: 2 });
const seconds = (value: number) => duration(value * 1000);
const times = (value: number) => `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}×`;

export const GA_REPORT_METRICS: Record<GaReportMetric, GaReportMetricDef> = {
  activeUsers: { label: "Users", format: count, additive: true },
  newUsers: { label: "New users", format: count, additive: true },
  sessions: { label: "Sessions", format: count, additive: true },
  screenPageViews: { label: "Views", format: count, additive: true },
  engagementRate: { label: "Engagement rate", format: ratio, additive: false },
  averageSessionDuration: { label: "Avg. session", format: seconds, additive: false },
  eventCount: { label: "Event count", format: count, additive: true },
  keyEvents: { label: "Key events", format: count, additive: true },
  userEngagementDuration: { label: "Engagement time", format: seconds, additive: true },
  purchaseRevenue: { label: "Revenue", format: money, additive: true },
  transactions: { label: "Purchases", format: count, additive: true },
  averagePurchaseRevenue: { label: "Avg. order value", format: money, additive: false },
  itemsViewed: { label: "Items viewed", format: count, additive: true },
  itemsAddedToCart: { label: "Added to cart", format: count, additive: true },
  itemsPurchased: { label: "Items purchased", format: count, additive: true },
  itemRevenue: { label: "Item revenue", format: money, additive: true },
  advertiserAdCost: { label: "Ad cost", format: money, additive: true },
  totalRevenue: { label: "Total revenue", format: money, additive: true },
  returnOnAdSpend: { label: "ROAS", format: times, additive: false },
};

export const PREVIOUS_PREFIX = "previous:";

export function changeText(value: number): string {
  if (!Number.isFinite(value)) return "New";
  return `${value > 0 ? "+" : ""}${value.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;
}

export const ALL_REPORT_METRICS: GaReportMetric[] = [
  "activeUsers",
  "newUsers",
  "sessions",
  "screenPageViews",
  "engagementRate",
  "averageSessionDuration",
  "keyEvents",
];

export const EVENT_REPORT_METRICS: GaReportMetric[] = ["eventCount", "activeUsers", "keyEvents"];
export const VISIT_REPORT_METRICS: GaReportMetric[] = ["sessions", "activeUsers", "engagementRate", "averageSessionDuration", "keyEvents"];
export const PAGE_REPORT_METRICS: GaReportMetric[] = ["screenPageViews", "activeUsers", "engagementRate", "userEngagementDuration"];
export const COMPARE_REPORT_METRICS: GaReportMetric[] = ["sessions", "activeUsers", "keyEvents"];
export const REVENUE_REPORT_METRICS: GaReportMetric[] = ["purchaseRevenue", "transactions", "averagePurchaseRevenue"];
export const ITEM_REPORT_METRICS: GaReportMetric[] = ["itemsViewed", "itemsAddedToCart", "itemsPurchased", "itemRevenue"];
export const AD_REPORT_METRICS: GaReportMetric[] = ["advertiserAdCost", "totalRevenue", "returnOnAdSpend"];

export const GA_METRIC_API_NAMES: Record<string, string> = {
  users: "activeUsers",
  newUsers: "newUsers",
  sessions: "sessions",
  views: "screenPageViews",
  engagementRate: "engagementRate",
  avgSessionDuration: "averageSessionDuration",
  keyEvents: "keyEvents",
};

const capitalize = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const KEY_FORMATS: Record<string, (key: string) => string> = {
  deviceCategory: capitalize,
  newVsReturning: capitalize,
  userGender: capitalize,
  dayOfWeek: (key) => WEEKDAYS[Number(key)] ?? key,
  hour: (key) => `${key.padStart(2, "0")}:00`,
};

export function formatDimensionKey(dimension: string, key: string): string {
  return KEY_FORMATS[dimension]?.(key) ?? key;
}
