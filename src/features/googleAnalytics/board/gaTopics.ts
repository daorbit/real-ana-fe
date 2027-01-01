import { GA_FORMER_NAMES } from "@/features/googleAnalytics/board/gaFormerNames";
import {
  GA_CATALOG,
  GA_CATALOG_BY_ID,
  type GaCatalogGroup,
  type GaCatalogItem,
} from "@/features/googleAnalytics/board/gaWidgetCatalog";

export type GaTopic = "traffic" | "pages" | "leads" | "visitors" | "ads";

export const GA_TOPICS: { id: GaTopic; label: string; short: string }[] = [
  { id: "traffic", label: "Traffic", short: "Traffic" },
  { id: "pages", label: "Pages", short: "Pages" },
  { id: "leads", label: "Leads", short: "Leads" },
  { id: "visitors", label: "Visitors", short: "Visitors" },
  { id: "ads", label: "Google Ads", short: "Ads" },
];

const POPULAR: Record<GaTopic, string[]> = {
  traffic: ["channels", "aiReferrals", "dailyVisits", "campaigns", "sources", "activeNow"],
  pages: ["pages", "landingPages", "notFoundPages", "pageEngagement", "searchPages"],
  leads: ["leadEvents", "events", "revenueSources", "keyEventsOverTime"],
  visitors: ["countries", "devices", "newVsReturning", "weekdays", "cityScreens"],
  ads: ["adsCampaigns", "adsWastedQueries", "adsKeywords", "adsNetworks"],
};

const GROUP_TOPICS: Record<GaCatalogGroup, GaTopic | null> = {
  Custom: null,
  Quantalog: "leads",
  Overview: "traffic",
  Acquisition: "traffic",
  Engagement: "pages",
  Conversions: "leads",
  "Google Ads": "ads",
  Geography: "visitors",
  Tech: "visitors",
  Audience: "visitors",
  Time: "visitors",
  Realtime: "traffic",
};

const POPULAR_TOPICS = new Map(GA_TOPICS.flatMap(({ id }) => POPULAR[id].map((widget) => [widget, id] as const)));

export function topicOf(item: GaCatalogItem): GaTopic | null {
  return POPULAR_TOPICS.get(item.id) ?? GROUP_TOPICS[item.group];
}

export function popularIn(topic: GaTopic): GaCatalogItem[] {
  return POPULAR[topic].flatMap((id) => (GA_CATALOG_BY_ID[id] ? [GA_CATALOG_BY_ID[id]] : []));
}

export function othersIn(topic: GaTopic): GaCatalogItem[] {
  return GA_CATALOG.filter((item) => topicOf(item) === topic && !POPULAR_TOPICS.has(item.id));
}

function searchText(item: GaCatalogItem): string {
  const former = GA_FORMER_NAMES[item.id] ?? "";
  return `${item.name} ${former} ${item.description} ${item.keyLabel} ${item.dimension ?? ""} ${item.group}`.toLowerCase();
}

export function searchWidgets(query: string): GaCatalogItem[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return GA_CATALOG.filter((item) => !item.custom && words.every((word) => searchText(item).includes(word)));
}
