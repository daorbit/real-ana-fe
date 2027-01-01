import type {
  Bucket,
  GoogleAnalyticsOverview,
  GoogleAnalyticsRealtime,
  GoogleAnalyticsReport,
  GoogleAnalyticsReports,
  GoogleAnalyticsStatus,
  GoogleAnalyticsTotals,
} from "@/shared/types";
import { DEMO_SERVICE_ACCOUNT } from "@/features/demo/demoSearchConsole";
import { demoCustomReport, isDemoCustomReport } from "@/features/demo/demoGoogleAnalyticsCustom";
import { demoPresetReport, isDemoPreset } from "@/features/demo/demoGoogleAnalyticsPresets";

const DEMO_PROPERTY_ID = "123456789";
const DEMO_PROPERTY_NAME = "Acme – GA4";
const DAY = 86_400_000;

const PAGES = ["/", "/pricing", "/docs", "/blog/launch", "/features", "/about", "/docs/api", "/changelog"];
const CHANNELS = ["Organic Search", "Direct", "Referral", "Organic Social", "Email", "Paid Search"];
const COUNTRIES = ["United States", "India", "United Kingdom", "Germany", "Canada", "Australia"];
const DEVICES = ["desktop", "mobile", "tablet"];
const KEY_EVENTS = ["sign_up", "generate_lead", "purchase", "book_demo"];

function wave(i: number, seed: number): number {
  return 1 + Math.sin(i * 0.9 + seed) * 0.18 + Math.sin(i * 2.3 + seed * 1.7) * 0.08;
}

function decaying(labels: string[], total: number, ratio = 0.62): Bucket[] {
  const weights = labels.map((_, i) => Math.pow(ratio, i));
  const sum = weights.reduce((a, b) => a + b, 0);
  return labels.map((key, i) => ({ key, count: Math.round((weights[i] / sum) * total) }));
}

function totalsFor(users: number): GoogleAnalyticsTotals {
  return {
    users,
    newUsers: Math.round(users * 0.71),
    sessions: Math.round(users * 1.38),
    views: Math.round(users * 3.1),
    engagementRate: 0.584,
    avgSessionDuration: 154,
    keyEvents: Math.round(users * 0.042),
  };
}

export function demoGoogleAnalyticsStatus(): GoogleAnalyticsStatus {
  return {
    configured: true,
    connected: true,
    serviceAccountEmail: DEMO_SERVICE_ACCOUNT,
    connection: {
      googleEmail: DEMO_SERVICE_ACCOUNT,
      status: "active",
      statusMessage: "",
      connectedAt: new Date(Date.now() - 40 * DAY).toISOString(),
      propertyId: DEMO_PROPERTY_ID,
      propertyName: DEMO_PROPERTY_NAME,
    },
  };
}

function demoSeries(days: number, offsetDays: number, scale: number, seed: number) {
  const now = Date.now();
  return Array.from({ length: days }, (_, i) => {
    const users = Math.round(420 * scale * wave(i, seed) * (1 + (i / days) * 0.22));
    return {
      date: new Date(now - (days - i + offsetDays) * DAY).toISOString().slice(0, 10),
      ...totalsFor(users),
      engagementRate: 0.52 + Math.sin(i * 0.8 + seed) * 0.06,
      avgSessionDuration: 140 + Math.round(Math.sin(i * 1.1 + seed) * 25),
    };
  });
}

export function demoGoogleAnalyticsOverview(days: number): GoogleAnalyticsOverview {
  const now = Date.now();
  const daily = demoSeries(days, 0, 1, 1);
  const users = Math.round(daily.reduce((sum, d) => sum + d.users, 0) * 0.82);
  const totals = totalsFor(users);
  const previous = { ...totalsFor(Math.round(users * 0.88)), engagementRate: 0.561, avgSessionDuration: 147 };

  return {
    propertyId: DEMO_PROPERTY_ID,
    propertyName: DEMO_PROPERTY_NAME,
    days,
    startDate: daily[0]?.date ?? "",
    endDate: daily[daily.length - 1]?.date ?? "",
    totals,
    previous,
    daily,
    previousDaily: demoSeries(days, days, 0.86, 2.4),
    pages: decaying(PAGES, totals.views).map((p) => ({ key: p.key, views: p.count, users: Math.round(p.count / 2.6) })),
    channels: decaying(CHANNELS, totals.sessions, 0.55),
    countries: decaying(COUNTRIES, users),
    devices: decaying(DEVICES, users, 0.48),
    keyEvents: decaying(KEY_EVENTS, totals.keyEvents, 0.5),
    fetchedAt: new Date(now).toISOString(),
  };
}

const DEMO_KEYS: Record<string, string[]> = {
  sessionDefaultChannelGroup: CHANNELS,
  firstUserDefaultChannelGroup: CHANNELS,
  sessionSourceMedium: ["google / organic", "(direct) / (none)", "linkedin.com / referral", "newsletter / email", "bing / organic", "t.co / referral"],
  sessionSource: ["google", "(direct)", "linkedin.com", "newsletter", "bing", "t.co", "github.com"],
  sessionCampaignName: ["(organic)", "(direct)", "spring_launch", "webinar_may", "retargeting"],
  pagePath: PAGES,
  pageTitle: ["Acme – Home", "Pricing – Acme", "Docs – Acme", "We launched – Acme", "Features – Acme", "About – Acme"],
  landingPage: PAGES,
  hostName: ["acme.example", "docs.acme.example", "app.acme.example"],
  eventName: ["page_view", "session_start", "scroll", "user_engagement", "click", ...KEY_EVENTS],
  country: COUNTRIES,
  region: ["California", "Maharashtra", "England", "New York", "Karnataka", "Texas", "Bavaria"],
  city: ["San Francisco", "Mumbai", "London", "New York", "Bengaluru", "Austin", "Berlin", "Toronto"],
  language: ["English", "German", "Hindi", "French", "Spanish"],
  deviceCategory: DEVICES,
  operatingSystem: ["Windows", "macOS", "iOS", "Android", "Linux"],
  browser: ["Chrome", "Safari", "Edge", "Firefox", "Samsung Internet"],
  platform: ["web", "Android", "iOS"],
  screenResolution: ["1920x1080", "1440x900", "390x844", "1536x864", "2560x1440", "414x896"],
  newVsReturning: ["new", "returning"],
  userAgeBracket: ["18-24", "25-34", "35-44", "45-54", "55-64", "65+"],
  userGender: ["male", "female"],
  dayOfWeek: ["0", "1", "2", "3", "4", "5", "6"],
  hour: Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0")),
};

const DEMO_METRICS = ["activeUsers", "newUsers", "sessions", "screenPageViews", "engagementRate", "averageSessionDuration", "eventCount", "keyEvents"];
const DEMO_EVENT_METRICS = ["eventCount", "activeUsers", "keyEvents"];

function demoRows(dimension: string, users: number): GoogleAnalyticsReport["rows"] {
  const keys = DEMO_KEYS[dimension] ?? [];
  const chronological = dimension === "hour" || dimension === "dayOfWeek" || dimension === "userAgeBracket";
  const buckets = chronological
    ? keys.map((key, i) => ({ key, count: Math.round((users / keys.length) * wave(i, 2) * (dimension === "hour" ? 0.4 + Math.sin(((i - 6) / 24) * Math.PI) * 0.9 : 1)) }))
    : decaying(keys, users, 0.6);
  return buckets.map(({ key, count }, i) =>
    dimension === "eventName"
      ? { key, values: [count * 6, count, KEY_EVENTS.includes(key) ? Math.round(count * 0.3) : 0] }
      : {
          key,
          values: [
            count,
            Math.round(count * 0.7),
            Math.round(count * 1.38),
            Math.round(count * 3.1),
            0.52 + ((i * 7) % 11) / 100,
            120 + ((i * 37) % 90),
            Math.round(count * 9.4),
            Math.round(count * 0.04),
          ],
        },
  );
}

export function demoGoogleAnalyticsReports(days: number, dims: string): GoogleAnalyticsReports {
  const users = Math.round(420 * days * 0.82);
  const reports: GoogleAnalyticsReports["reports"] = {};
  for (const dimension of dims.split(",").filter(Boolean)) {
    if (isDemoCustomReport(dimension)) {
      reports[dimension] = demoCustomReport(dimension, days, users, (id) => DEMO_KEYS[id] ?? []);
      continue;
    }
    if (isDemoPreset(dimension)) {
      reports[dimension] = demoPresetReport(dimension, users);
      continue;
    }
    reports[dimension] = {
      dimension,
      metrics: dimension === "eventName" ? DEMO_EVENT_METRICS : DEMO_METRICS,
      rows: demoRows(dimension, users),
    };
  }
  return { propertyId: DEMO_PROPERTY_ID, days, reports, fetchedAt: new Date().toISOString() };
}

export function demoGoogleAnalyticsRealtime(): GoogleAnalyticsRealtime {
  const activeUsers = 18 + Math.round(Math.sin(Date.now() / 90_000) * 5);
  return {
    propertyId: DEMO_PROPERTY_ID,
    activeUsers,
    pages: decaying(PAGES.slice(0, 5), activeUsers),
    countries: decaying(COUNTRIES, activeUsers),
    devices: decaying(DEVICES, activeUsers, 0.48),
    fetchedAt: new Date().toISOString(),
  };
}
