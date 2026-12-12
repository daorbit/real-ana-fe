import type { GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import {
  ADS_CAMPAIGN_METRICS,
  ADS_KEYWORD_METRICS,
  ADS_QUERY_METRICS,
  ADS_SPEND_METRICS,
  AD_REPORT_METRICS,
  ALL_REPORT_METRICS,
  COMPARE_REPORT_METRICS,
  EVENT_REPORT_METRICS,
  ITEM_REPORT_METRICS,
  PAGE_REPORT_METRICS,
  REVENUE_REPORT_METRICS,
  VISIT_REPORT_METRICS,
  type GaReportMetric,
  type GaReportMetricDef,
} from "@/features/googleAnalytics/board/gaReportCatalog";

export type GaView = "list" | "map" | "table" | "bars" | "donut" | "columns" | "line" | "number";
export type GaWidgetKind = "overview" | "time" | "report" | "live" | "joined";
export type GaLiveSource = "pages" | "countries" | "devices";
export type GaJoinedSource = "revenueSources" | "revenuePages" | "searchPages";
export type GaSpan = 1 | 2 | 3 | 4;

export type GaCatalogGroup =
  | "Custom"
  | "Quantalog"
  | "Overview"
  | "Acquisition"
  | "Engagement"
  | "Conversions"
  | "Google Ads"
  | "Geography"
  | "Tech"
  | "Audience"
  | "Time"
  | "Realtime";

export const GA_CATALOG_GROUPS: GaCatalogGroup[] = [
  "Custom",
  "Quantalog",
  "Overview",
  "Acquisition",
  "Engagement",
  "Conversions",
  "Google Ads",
  "Geography",
  "Tech",
  "Audience",
  "Time",
  "Realtime",
];

export type GaCatalogItem = {
  id: string;
  name: string;
  group: GaCatalogGroup;
  description: string;
  kind: GaWidgetKind;
  dimension?: string;
  report?: string;
  where?: string;
  compare?: boolean;
  live?: GaLiveSource;
  joined?: GaJoinedSource;
  keyLabel: string;
  metric: string | null;
  metrics: string[];
  views: GaView[];
  view: GaView;
  top: number | null;
  span: GaSpan;
  ordered?: boolean;
  custom?: boolean;
  metricDefs?: Record<string, GaReportMetricDef>;
};

export const CUSTOM_WIDGET_ID = "custom";
export const CUSTOM_VIEWS: GaView[] = ["list", "table", "bars", "donut", "columns"];

const TIME_METRICS: GaMetricKey[] = ["sessions", "users", "newUsers", "views", "keyEvents"];
const LIST: GaView[] = ["table", "bars", "donut", "columns"];
const SHARE: GaView[] = ["donut", "bars", "table"];
const ORDERED: GaView[] = ["columns", "table", "bars"];
const TIME: GaView[] = ["line", "columns", "table"];

function report(
  id: string,
  name: string,
  group: GaCatalogGroup,
  description: string,
  dimension: string,
  keyLabel: string,
  metric: GaReportMetric,
  views: GaView[],
  span: GaSpan,
  extra: Partial<GaCatalogItem> = {},
): GaCatalogItem {
  const all: GaView[] = extra.ordered || views.includes("list") ? views : ["list", ...views];
  return {
    id,
    name,
    group,
    description,
    kind: "report",
    dimension,
    keyLabel,
    metric,
    metrics: ALL_REPORT_METRICS,
    views: all,
    view: all[0],
    top: extra.ordered ? null : 10,
    span,
    ...extra,
  };
}

function live(id: string, name: string, description: string, source: GaLiveSource, keyLabel: string, views: GaView[]): GaCatalogItem {
  return {
    id,
    name,
    group: "Realtime",
    description,
    kind: "live",
    live: source,
    keyLabel,
    metric: null,
    metrics: [],
    views,
    view: views[0],
    top: 5,
    span: 1,
  };
}

function joined(
  id: string,
  name: string,
  description: string,
  source: GaJoinedSource,
  dimension: string,
  keyLabel: string,
): GaCatalogItem {
  return {
    id,
    name,
    group: "Quantalog",
    description,
    kind: "joined",
    joined: source,
    dimension,
    keyLabel,
    metric: null,
    metrics: [],
    views: ["table"],
    view: "table",
    top: 10,
    span: 4,
  };
}

export const GA_CATALOG: GaCatalogItem[] = [
  {
    id: CUSTOM_WIDGET_ID,
    name: "Custom report",
    group: "Custom",
    description: "Pick any GA4 dimensions and metrics, your own custom ones too, then filter and sort them.",
    kind: "report",
    keyLabel: "Dimension",
    metric: null,
    metrics: [],
    views: CUSTOM_VIEWS,
    view: "list",
    top: 10,
    span: 2,
    custom: true,
  },
  joined(
    "revenueSources",
    "Visits to leads and revenue",
    "GA4 sessions from each source beside the leads, customers and revenue it brought. GA4 can't show this.",
    "revenueSources",
    "sessionSourceMedium",
    "Source",
  ),
  joined(
    "revenuePages",
    "Landing pages to leads",
    "Which landing pages turn visits into leads and paid customers.",
    "revenuePages",
    "landingPage",
    "Landing page",
  ),
  joined(
    "searchPages",
    "Landing pages in Google Search",
    "GA4 sessions beside Search Console clicks, impressions and position for each page.",
    "searchPages",
    "landingPage",
    "Page",
  ),
  {
    id: "keyMetrics",
    name: "Key metrics",
    group: "Overview",
    description: "Users, sessions, views, engagement and key events in one widget. Click a number to chart it.",
    kind: "overview",
    keyLabel: "Date",
    metric: null,
    metrics: [],
    views: [],
    view: "line",
    top: null,
    span: 4,
  },
  {
    id: "dailyVisits",
    name: "Daily web visits",
    group: "Overview",
    description: "Sessions for each day, against the period before.",
    kind: "time",
    keyLabel: "Date",
    metric: "sessions",
    metrics: TIME_METRICS,
    views: TIME,
    view: "line",
    top: null,
    span: 4,
  },
  {
    id: "keyEventsOverTime",
    name: "Key events over time",
    group: "Conversions",
    description: "Sign-ups, leads and other key events for each day.",
    kind: "time",
    keyLabel: "Date",
    metric: "keyEvents",
    metrics: TIME_METRICS,
    views: TIME,
    view: "line",
    top: null,
    span: 2,
  },
  {
    id: "usersOverTime",
    name: "Users over time",
    group: "Overview",
    description: "Active users for each day.",
    kind: "time",
    keyLabel: "Date",
    metric: "users",
    metrics: TIME_METRICS,
    views: TIME,
    view: "line",
    top: null,
    span: 2,
  },
  report("newVsReturning", "New vs returning users", "Overview", "First-time visitors against people who came back.", "newVsReturning", "User type", "activeUsers", SHARE, 1),
  report("channels", "Traffic by channel", "Acquisition", "Organic Search, Direct, Referral and more.", "sessionDefaultChannelGroup", "Channel", "sessions", SHARE, 1),
  report("sources", "Top traffic sources", "Acquisition", "Sites and search engines sending visits.", "sessionSource", "Source", "sessions", ["bars", "table", "donut", "columns"], 2),
  report("sourceMedium", "Source / medium", "Acquisition", "Where each session came from, like google / organic.", "sessionSourceMedium", "Source / medium", "sessions", LIST, 2),
  report("campaigns", "Campaign performance", "Acquisition", "Sessions and key events from your UTM campaigns.", "sessionCampaignName", "Campaign", "sessions", LIST, 2),
  report("firstChannel", "How new users found you", "Acquisition", "The channel that first brought each new user.", "firstUserDefaultChannelGroup", "First-user channel", "newUsers", ["bars", "table", "donut", "columns"], 2),
  report("aiReferrals", "AI assistant referrals", "Acquisition", "Visits from ChatGPT, Perplexity, Gemini and other AI assistants.", "sessionSource", "AI assistant", "sessions", LIST, 2, { report: "aiReferrals", where: "channel is AI Assistant", metrics: VISIT_REPORT_METRICS }),
  report("channelsCompare", "Channels vs previous period", "Acquisition", "Which channels grew or dropped against the period before.", "sessionDefaultChannelGroup", "Channel", "sessions", ["table", "bars"], 2, { report: "channelsCompare", where: "this period against the one before", compare: true, metrics: COMPARE_REPORT_METRICS }),
  report("events", "Usage by event name", "Engagement", "Every event GA4 counted, like page_view and file_convert.", "eventName", "Event name", "eventCount", LIST, 2, { metrics: EVENT_REPORT_METRICS }),
  report("keyEvents", "Key events by name", "Engagement", "The events you marked as key events (conversions).", "eventName", "Key event", "keyEvents", ["bars", "table", "donut", "columns"], 2, { metrics: EVENT_REPORT_METRICS }),
  report("pages", "Top pages", "Engagement", "Views and users for each page path.", "pagePath", "Page path", "screenPageViews", LIST, 2),
  report("pageTitles", "Top page titles", "Engagement", "Views grouped by page title.", "pageTitle", "Page title", "screenPageViews", LIST, 2),
  report("landingPages", "Top landing pages", "Engagement", "The first page people see in a session.", "landingPage", "Landing page", "sessions", LIST, 2),
  report("pageEngagement", "Engagement rate by page", "Engagement", "Which pages keep people around.", "pagePath", "Page path", "engagementRate", ["table", "bars", "columns"], 2),
  report("organicPages", "Organic search pages", "Engagement", "What visitors from Google and other search engines read.", "pagePath", "Page path", "screenPageViews", LIST, 2, { report: "organicPages", where: "channel is Organic Search", metrics: PAGE_REPORT_METRICS }),
  report("scrollPages", "Scroll depth by page", "Engagement", "Pages people read to the bottom (90% scroll).", "pagePath", "Page path", "eventCount", ["bars", "table", "columns"], 2, { report: "scrollPages", where: "event is scroll", metrics: EVENT_REPORT_METRICS.slice(0, 2) }),
  report("notFoundPages", "Broken pages (404)", "Engagement", "Dead links visitors are hitting.", "pagePath", "Page path", "screenPageViews", ["table", "bars"], 2, { report: "notFoundPages", where: "page title contains \"not found\" or \"404\"", metrics: ["screenPageViews", "activeUsers"] }),
  report("leadEvents", "Lead and sign-up events", "Conversions", "generate_lead, sign_up, form_submit and purchase counts.", "eventName", "Event name", "eventCount", ["bars", "table", "donut", "columns"], 2, { report: "leadEvents", where: "event is generate_lead, sign_up, form_submit or purchase", metrics: EVENT_REPORT_METRICS }),
  report("revenueChannels", "Revenue by channel", "Conversions", "Which channels make money. Needs ecommerce purchase events.", "sessionDefaultChannelGroup", "Channel", "purchaseRevenue", ["bars", "table", "donut", "columns"], 2, { report: "revenueChannels", metrics: REVENUE_REPORT_METRICS }),
  report("products", "Product funnel", "Conversions", "Items viewed, added to cart and bought. Needs ecommerce item events.", "itemName", "Item", "itemsViewed", ["table", "bars", "columns"], 2, { report: "products", metrics: ITEM_REPORT_METRICS }),
  report("paidCampaigns", "Paid campaign ROAS", "Google Ads", "Ad cost, revenue and return for linked Google Ads campaigns.", "sessionCampaignName", "Campaign", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "paidCampaigns", where: "medium is cpc", metrics: AD_REPORT_METRICS }),
  report("adsCampaigns", "Google Ads campaigns", "Google Ads", "Cost, clicks, cost per key event and ROAS for each campaign. Needs Google Ads linked in GA4.", "sessionGoogleAdsCampaignName", "Campaign", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "adsCampaigns", metrics: ADS_CAMPAIGN_METRICS }),
  report("adsAdGroups", "Google Ads ad groups", "Google Ads", "Spend and results for each ad group. Needs Google Ads linked in GA4.", "sessionGoogleAdsAdGroupName", "Ad group", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "adsAdGroups", metrics: ADS_SPEND_METRICS }),
  report("adsKeywords", "Google Ads keywords", "Google Ads", "What each keyword costs per click. Needs Google Ads linked in GA4.", "sessionGoogleAdsKeyword", "Keyword", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "adsKeywords", metrics: ADS_KEYWORD_METRICS }),
  report("adsWastedQueries", "Wasted spend search terms", "Google Ads", "Searches that cost money and brought no key events.", "sessionGoogleAdsQuery", "Search term", "advertiserAdCost", ["table", "bars"], 2, { report: "adsWastedQueries", where: "key events are 0", metrics: ADS_QUERY_METRICS }),
  report("adsNetworks", "Spend by ad network", "Google Ads", "Search, Display, YouTube and the rest, side by side.", "sessionGoogleAdsAdNetworkType", "Network", "advertiserAdCost", ["donut", "bars", "table"], 1, { report: "adsNetworks", metrics: ADS_SPEND_METRICS }),
  report("cityScreens", "Screens in top 5 cities", "Geography", "Page and screen views from your five busiest cities.", "city", "City", "screenPageViews", ["bars", "table", "donut", "columns"], 2, { top: 5 }),
  report("countries", "Users by country", "Geography", "Where your visitors are.", "country", "Country", "activeUsers", ["map", "list", "bars", "table", "donut", "columns"], 2),
  report("regions", "Users by region", "Geography", "States and regions.", "region", "Region", "activeUsers", LIST, 2),
  report("languages", "Users by language", "Geography", "Browser language of your visitors.", "language", "Language", "activeUsers", ["bars", "table", "donut", "columns"], 1),
  report("devices", "Users by device", "Tech", "Desktop, mobile and tablet split.", "deviceCategory", "Device", "activeUsers", SHARE, 1),
  report("browsers", "Users by browser", "Tech", "Chrome, Safari, Edge and the rest.", "browser", "Browser", "activeUsers", ["bars", "table", "donut", "columns"], 1),
  report("operatingSystems", "Users by operating system", "Tech", "Windows, iOS, Android and more.", "operatingSystem", "Operating system", "activeUsers", SHARE, 1),
  report("screens", "Screen resolutions", "Tech", "The screen sizes your site is seen on.", "screenResolution", "Resolution", "activeUsers", LIST, 2),
  report("platforms", "Web vs app", "Tech", "Web, Android and iOS split.", "platform", "Platform", "activeUsers", SHARE, 1),
  report("age", "Users by age", "Audience", "Age brackets. Needs Google signals on in GA4.", "userAgeBracket", "Age", "activeUsers", ORDERED, 2, { ordered: true }),
  report("gender", "Users by gender", "Audience", "Needs Google signals on in GA4.", "userGender", "Gender", "activeUsers", SHARE, 1),
  report("weekdays", "Visits by day of week", "Time", "Which weekdays bring the most traffic.", "dayOfWeek", "Day", "sessions", ORDERED, 2, { ordered: true }),
  report("hours", "Visits by hour of day", "Time", "When people visit, in your property's time zone.", "hour", "Hour", "sessions", ORDERED, 2, { ordered: true }),
  live("activeNow", "Active users right now", "People on your site in the last 30 minutes and their pages.", "pages", "Page or screen", ["number", "table", "bars"]),
  live("activeCountries", "Active users by country", "Where people are right now.", "countries", "Country", ["bars", "table", "number"]),
  live("activeDevices", "Active users by device", "Desktop and mobile right now.", "devices", "Device", ["bars", "table", "number"]),
];

export const GA_CATALOG_BY_ID: Record<string, GaCatalogItem> = Object.fromEntries(GA_CATALOG.map((i) => [i.id, i]));

export function reportKeyOf(item: GaCatalogItem): string {
  return item.report ?? item.dimension ?? "";
}

export function needsReport(item: GaCatalogItem): boolean {
  return (item.kind === "report" || item.kind === "joined") && Boolean(reportKeyOf(item));
}

export function searchCatalog(items: GaCatalogItem[], query: string, group: GaCatalogGroup | "All"): GaCatalogItem[] {
  const q = query.trim().toLowerCase();
  return items.filter(
    (item) =>
      (group === "All" || item.group === group) &&
      (!q || `${item.name} ${item.description} ${item.keyLabel}`.toLowerCase().includes(q)),
  );
}
