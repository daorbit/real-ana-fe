import { compact, duration, num, ratio } from "@/shared/lib";

export type GaReportMetric =
  | "activeUsers"
  | "newUsers"
  | "sessions"
  | "screenPageViews"
  | "engagementRate"
  | "averageSessionDuration"
  | "eventCount"
  | "keyEvents";

export type GaReportMetricDef = {
  label: string;
  format: (value: number) => string;
  additive: boolean;
};

const count = (value: number) => (value >= 100_000 ? compact(value) : num(Math.round(value)));

export const GA_REPORT_METRICS: Record<GaReportMetric, GaReportMetricDef> = {
  activeUsers: { label: "Users", format: count, additive: true },
  newUsers: { label: "New users", format: count, additive: true },
  sessions: { label: "Sessions", format: count, additive: true },
  screenPageViews: { label: "Views", format: count, additive: true },
  engagementRate: { label: "Engagement rate", format: ratio, additive: false },
  averageSessionDuration: {
    label: "Avg. session",
    format: (seconds) => duration(seconds * 1000),
    additive: false,
  },
  eventCount: { label: "Event count", format: count, additive: true },
  keyEvents: { label: "Key events", format: count, additive: true },
};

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
