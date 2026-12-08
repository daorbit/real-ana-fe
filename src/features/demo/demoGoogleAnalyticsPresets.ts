import type { GoogleAnalyticsReport } from "@/shared/types";

type Preset = {
  dimension: string;
  keys: string[];
  metrics: string[];
  share: number;
  values: (count: number, i: number) => number[];
};

const CHANNELS = ["Organic Search", "Direct", "Referral", "Organic Social", "Email", "Paid Search"];
const PAGES = ["/", "/pricing", "/docs", "/blog/launch", "/features", "/about"];

const PRESETS: Record<string, Preset> = {
  aiReferrals: {
    dimension: "sessionSource",
    keys: ["chatgpt.com", "perplexity.ai", "gemini.google.com", "copilot.microsoft.com", "claude.ai"],
    metrics: ["sessions", "activeUsers", "engagementRate", "averageSessionDuration", "keyEvents"],
    share: 0.04,
    values: (c, i) => [Math.round(c * 1.3), c, 0.58 + (i % 3) / 20, 96 + i * 14, Math.round(c * 0.06)],
  },
  channelsCompare: {
    dimension: "sessionDefaultChannelGroup",
    keys: CHANNELS,
    metrics: ["sessions", "activeUsers", "keyEvents", "previous:sessions", "previous:activeUsers", "previous:keyEvents"],
    share: 1,
    values: (c, i) => {
      const before = 1 + ((i * 7) % 5 - 2) / 10;
      return [Math.round(c * 1.38), c, Math.round(c * 0.04), Math.round(c * 1.38 * before), Math.round(c * before), Math.round(c * 0.04 * before)];
    },
  },
  organicPages: {
    dimension: "pagePath",
    keys: PAGES,
    metrics: ["screenPageViews", "activeUsers", "engagementRate", "userEngagementDuration"],
    share: 0.9,
    values: (c, i) => [c, Math.round(c / 2.4), 0.55 + (i % 4) / 25, Math.round(c * 41)],
  },
  scrollPages: {
    dimension: "pagePath",
    keys: PAGES,
    metrics: ["eventCount", "activeUsers"],
    share: 0.5,
    values: (c) => [c, Math.round(c * 0.8)],
  },
  notFoundPages: {
    dimension: "pagePath",
    keys: ["/old-pricing", "/blog/launch-2023", "/docs/v1/setup"],
    metrics: ["screenPageViews", "activeUsers"],
    share: 0.01,
    values: (c) => [c, Math.round(c * 0.9)],
  },
  leadEvents: {
    dimension: "eventName",
    keys: ["form_submit", "sign_up", "generate_lead", "purchase"],
    metrics: ["eventCount", "activeUsers", "keyEvents"],
    share: 0.08,
    values: (c, i) => [c, Math.round(c * 0.92), i === 0 ? 0 : c],
  },
  revenueChannels: {
    dimension: "sessionDefaultChannelGroup",
    keys: CHANNELS,
    metrics: ["purchaseRevenue", "transactions", "averagePurchaseRevenue"],
    share: 0.01,
    values: (c, i) => [c * (48 + i * 3), c, 48 + i * 3],
  },
  products: {
    dimension: "itemName",
    keys: ["Pro plan", "Starter plan", "Team add-on", "Onboarding call"],
    metrics: ["itemsViewed", "itemsAddedToCart", "itemsPurchased", "itemRevenue"],
    share: 0.2,
    values: (c, i) => [c, Math.round(c * 0.22), Math.round(c * 0.07), Math.round(c * 0.07) * (79 - i * 15)],
  },
  paidCampaigns: {
    dimension: "sessionCampaignName",
    keys: ["spring_launch", "brand_search", "retargeting"],
    metrics: ["advertiserAdCost", "totalRevenue", "returnOnAdSpend"],
    share: 0.03,
    values: (c, i) => {
      const cost = c * 2.4;
      const roas = 3.1 - i * 0.9;
      return [cost, cost * roas, roas];
    },
  },
  adsCampaigns: {
    dimension: "sessionGoogleAdsCampaignName",
    keys: ["Brand search", "Spring launch", "Competitor terms", "Retargeting"],
    metrics: ["advertiserAdCost", "advertiserAdClicks", "advertiserAdImpressions", "keyEvents", "advertiserAdCostPerKeyEvent", "returnOnAdSpend"],
    share: 0.05,
    values: (c, i) => {
      const cost = c * (2.1 + i * 0.6);
      const events = Math.max(1, Math.round(c * (0.09 - i * 0.02)));
      return [cost, c, c * 18, events, cost / events, 3.4 - i * 0.8];
    },
  },
  adsAdGroups: {
    dimension: "sessionGoogleAdsAdGroupName",
    keys: ["Brand – exact", "Analytics tool", "GA4 alternative", "Website stats"],
    metrics: ["advertiserAdCost", "advertiserAdClicks", "advertiserAdImpressions", "keyEvents"],
    share: 0.05,
    values: (c, i) => [c * (2 + i * 0.5), c, c * 20, Math.round(c * 0.06)],
  },
  adsKeywords: {
    dimension: "sessionGoogleAdsKeyword",
    keys: ["acme analytics", "website analytics", "google analytics alternative", "privacy analytics", "web stats tool"],
    metrics: ["advertiserAdCost", "advertiserAdClicks", "advertiserAdImpressions", "advertiserAdCostPerClick"],
    share: 0.04,
    values: (c, i) => [c * (1.2 + i * 0.7), c, c * 16, 1.2 + i * 0.7],
  },
  adsWastedQueries: {
    dimension: "sessionGoogleAdsQuery",
    keys: ["free analytics download", "analytics jobs", "what is a web stat", "acme login"],
    metrics: ["advertiserAdCost", "advertiserAdClicks", "keyEvents"],
    share: 0.008,
    values: (c, i) => [c * (2.6 - i * 0.3), c, 0],
  },
  adsNetworks: {
    dimension: "sessionGoogleAdsAdNetworkType",
    keys: ["Google Search", "Search partners", "Display Network", "YouTube"],
    metrics: ["advertiserAdCost", "advertiserAdClicks", "advertiserAdImpressions", "keyEvents"],
    share: 0.05,
    values: (c, i) => [c * (2.4 - i * 0.4), c, c * (14 + i * 30), Math.round(c * (0.08 - i * 0.015))],
  },
};

export function isDemoPreset(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(PRESETS, key);
}

export function demoPresetReport(key: string, users: number): GoogleAnalyticsReport {
  const preset = PRESETS[key];
  const total = users * preset.share;
  const weights = preset.keys.map((_, i) => Math.pow(0.6, i));
  const sum = weights.reduce((a, b) => a + b, 0);
  return {
    dimension: preset.dimension,
    metrics: preset.metrics,
    rows: preset.keys.map((k, i) => ({ key: k, values: preset.values(Math.max(1, Math.round((weights[i] / sum) * total)), i) })),
  };
}
