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
export type GaWidgetKind = "time" | "report" | "live" | "joined";
export type GaLiveSource = "pages" | "countries" | "devices";
export type GaJoinedSource = "revenueSources" | "revenuePages" | "searchPages";
export type GaSpan = 1 | 2 | 3;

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
export const DATE_VIEWS: GaView[] = ["line", "columns", "table", "list"];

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
    span: 3,
  };
}

export const GA_CATALOG: GaCatalogItem[] = [
  {
    id: CUSTOM_WIDGET_ID,
    name: "Your own widget",
    group: "Custom",
    description: "Pick any GA4 dimensions and metrics, your own custom ones too.",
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
    "Which visits become leads",
    "GA4 visits beside the leads, customers and revenue each source brought.",
    "revenueSources",
    "sessionSourceMedium",
    "Source",
  ),
  joined(
    "revenuePages",
    "Pages that bring leads",
    "First pages that turn visits into leads and paying customers.",
    "revenuePages",
    "landingPage",
    "Landing page",
  ),
  joined(
    "searchPages",
    "Pages people find on Google",
    "Visits beside Google Search clicks, impressions and position.",
    "searchPages",
    "landingPage",
    "Page",
  ),
  {
    id: "dailyVisits",
    name: "Visits over time",
    group: "Overview",
    description: "Every day, against the period before.",
    kind: "time",
    keyLabel: "Date",
    metric: "sessions",
    metrics: TIME_METRICS,
    views: TIME,
    view: "line",
    top: null,
    span: 2,
  },
  {
    id: "keyEventsOverTime",
    name: "Key events over time",
    group: "Conversions",
    description: "Sign-ups, leads and other key events each day.",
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
    name: "Visitors over time",
    group: "Overview",
    description: "How many people came each day.",
    kind: "time",
    keyLabel: "Date",
    metric: "users",
    metrics: TIME_METRICS,
    views: TIME,
    view: "line",
    top: null,
    span: 2,
  },
  report("newVsReturning", "New and returning", "Overview", "First visit, or coming back.", "newVsReturning", "User type", "activeUsers", SHARE, 1),
  report("channels", "Where visitors come from", "Acquisition", "Google, direct, social and other sites.", "sessionDefaultChannelGroup", "Channel", "sessions", SHARE, 2),
  report("sources", "Sites that send visits", "Acquisition", "Search engines and websites, by name.", "sessionSource", "Source", "sessions", ["bars", "table", "donut", "columns"], 1),
  report("sourceMedium", "Source and medium", "Acquisition", "Where each visit came from, like google / organic.", "sessionSourceMedium", "Source / medium", "sessions", LIST, 1),
  report("campaigns", "Campaigns", "Acquisition", "Visits from your newsletters, posts and promotions (UTM).", "sessionCampaignName", "Campaign", "sessions", LIST, 1),
  report("firstChannel", "How new people found you", "Acquisition", "What brought each person the first time.", "firstUserDefaultChannelGroup", "First-user channel", "newUsers", ["bars", "table", "donut", "columns"], 1),
  report("aiReferrals", "Visits from AI assistants", "Acquisition", "ChatGPT, Perplexity, Gemini and others.", "sessionSource", "AI assistant", "sessions", LIST, 1, { report: "aiReferrals", where: "channel is AI Assistant", metrics: VISIT_REPORT_METRICS }),
  report("channelsCompare", "Sources, before and now", "Acquisition", "Which ones grew or dropped.", "sessionDefaultChannelGroup", "Channel", "sessions", ["table", "bars"], 2, { report: "channelsCompare", where: "this period against the one before", compare: true, metrics: COMPARE_REPORT_METRICS }),
  report("events", "What people do", "Engagement", "Page views, scrolls, clicks and downloads.", "eventName", "Event name", "eventCount", LIST, 2, { metrics: EVENT_REPORT_METRICS }),
  report("keyEvents", "Key events", "Engagement", "The events you marked as key in GA4.", "eventName", "Key event", "keyEvents", ["bars", "table", "donut", "columns"], 1, { metrics: EVENT_REPORT_METRICS }),
  report("pages", "Most viewed pages", "Engagement", "What people read.", "pagePath", "Page path", "screenPageViews", LIST, 2),
  report("pageTitles", "Page titles", "Engagement", "Page views by title.", "pageTitle", "Page title", "screenPageViews", LIST, 1),
  report("landingPages", "Where visits start", "Engagement", "The first page people open.", "landingPage", "Landing page", "sessions", LIST, 1),
  report("pageEngagement", "Pages that hold attention", "Engagement", "Where people stay and look around.", "pagePath", "Page path", "engagementRate", ["table", "bars", "columns"], 1),
  report("organicPages", "Pages read from search", "Engagement", "What visitors from Google and Bing open.", "pagePath", "Page path", "screenPageViews", LIST, 1, { report: "organicPages", where: "channel is Organic Search", metrics: PAGE_REPORT_METRICS }),
  report("scrollPages", "Pages read to the end", "Engagement", "Where people scroll to the bottom.", "pagePath", "Page path", "eventCount", ["bars", "table", "columns"], 1, { report: "scrollPages", where: "event is scroll", metrics: EVENT_REPORT_METRICS.slice(0, 2) }),
  report("notFoundPages", "Broken pages", "Engagement", "Dead links people hit.", "pagePath", "Page path", "screenPageViews", ["table", "bars"], 1, { report: "notFoundPages", where: "page title contains \"not found\" or \"404\"", metrics: ["screenPageViews", "activeUsers"] }),
  report("leadEvents", "Leads and sign-ups", "Conversions", "Forms sent, sign-ups, leads and purchases.", "eventName", "Event name", "eventCount", ["bars", "table", "donut", "columns"], 1, { report: "leadEvents", where: "event is generate_lead, sign_up, form_submit or purchase", metrics: EVENT_REPORT_METRICS }),
  report("revenueChannels", "Sales by source", "Conversions", "Which sources make money. Needs purchase events in GA4.", "sessionDefaultChannelGroup", "Channel", "purchaseRevenue", ["bars", "table", "donut", "columns"], 1, { report: "revenueChannels", metrics: REVENUE_REPORT_METRICS }),
  report("products", "Products viewed and bought", "Conversions", "Viewed, added to cart, bought. Needs shop events in GA4.", "itemName", "Item", "itemsViewed", ["table", "bars", "columns"], 2, { report: "products", metrics: ITEM_REPORT_METRICS }),
  report("paidCampaigns", "Return on paid campaigns", "Google Ads", "Cost, revenue and return for each campaign.", "sessionCampaignName", "Campaign", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "paidCampaigns", where: "medium is cpc", metrics: AD_REPORT_METRICS }),
  report("adsCampaigns", "Google Ads campaigns", "Google Ads", "Cost, clicks and results for each campaign.", "sessionGoogleAdsCampaignName", "Campaign", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "adsCampaigns", metrics: ADS_CAMPAIGN_METRICS }),
  report("adsAdGroups", "Google Ads ad groups", "Google Ads", "Spend and results for each ad group.", "sessionGoogleAdsAdGroupName", "Ad group", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "adsAdGroups", metrics: ADS_SPEND_METRICS }),
  report("adsKeywords", "Google Ads keywords", "Google Ads", "What each keyword costs.", "sessionGoogleAdsKeyword", "Keyword", "advertiserAdCost", ["table", "bars", "columns"], 2, { report: "adsKeywords", metrics: ADS_KEYWORD_METRICS }),
  report("adsWastedQueries", "Searches wasting money", "Google Ads", "Paid searches that brought no key events.", "sessionGoogleAdsQuery", "Search term", "advertiserAdCost", ["table", "bars"], 1, { report: "adsWastedQueries", where: "key events are 0", metrics: ADS_QUERY_METRICS }),
  report("adsNetworks", "Spend by ad network", "Google Ads", "Search, Display, YouTube and the rest.", "sessionGoogleAdsAdNetworkType", "Network", "advertiserAdCost", ["donut", "bars", "table"], 1, { report: "adsNetworks", metrics: ADS_SPEND_METRICS }),
  report("cityScreens", "Top 5 cities", "Geography", "Page views from your busiest cities.", "city", "City", "screenPageViews", ["bars", "table", "donut", "columns"], 1, { top: 5 }),
  report("countries", "Countries", "Geography", "Where your visitors are.", "country", "Country", "activeUsers", ["map", "list", "bars", "table", "donut", "columns"], 2),
  report("regions", "States and regions", "Geography", "Where your visitors are, closer up.", "region", "Region", "activeUsers", LIST, 1),
  report("languages", "Languages", "Geography", "The language set in each visitor's browser.", "language", "Language", "activeUsers", ["bars", "table", "donut", "columns"], 1),
  report("devices", "Phones and computers", "Tech", "The devices people use.", "deviceCategory", "Device", "activeUsers", SHARE, 1),
  report("browsers", "Browsers", "Tech", "Chrome, Safari, Edge and the rest.", "browser", "Browser", "activeUsers", ["bars", "table", "donut", "columns"], 1),
  report("operatingSystems", "Operating systems", "Tech", "Windows, iOS, Android and more.", "operatingSystem", "Operating system", "activeUsers", SHARE, 1),
  report("screens", "Screen sizes", "Tech", "The sizes your site is seen on.", "screenResolution", "Resolution", "activeUsers", LIST, 1),
  report("platforms", "Website or app", "Tech", "Web, Android and iOS.", "platform", "Platform", "activeUsers", SHARE, 1),
  report("age", "Age", "Audience", "Needs Google signals on in GA4.", "userAgeBracket", "Age", "activeUsers", ORDERED, 1, { ordered: true }),
  report("gender", "Gender", "Audience", "Needs Google signals on in GA4.", "userGender", "Gender", "activeUsers", SHARE, 1),
  report("weekdays", "Busiest days", "Time", "Monday to Sunday.", "dayOfWeek", "Day", "sessions", ORDERED, 1, { ordered: true }),
  report("hours", "Busiest hours", "Time", "When people visit, in your property's time zone.", "hour", "Hour", "sessions", ORDERED, 2, { ordered: true }),
  live("activeNow", "On your site now", "People here in the last 30 minutes.", "pages", "Page or screen", ["number", "table", "bars"]),
  live("activeCountries", "Countries right now", "Where the people on your site are.", "countries", "Country", ["bars", "table", "number"]),
  live("activeDevices", "Devices right now", "Phones and computers on your site now.", "devices", "Device", ["bars", "table", "number"]),
];

export const GA_CATALOG_BY_ID: Record<string, GaCatalogItem> = Object.fromEntries(GA_CATALOG.map((i) => [i.id, i]));

export function reportKeyOf(item: GaCatalogItem): string {
  return item.report ?? item.dimension ?? "";
}

export function needsReport(item: GaCatalogItem): boolean {
  return (item.kind === "report" || item.kind === "joined") && Boolean(reportKeyOf(item));
}
