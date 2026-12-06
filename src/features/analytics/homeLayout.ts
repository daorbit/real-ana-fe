import type { WidgetId } from "@/features/analytics/widgetCatalog";

export type HomeLayout = {
  metrics: WidgetId[];
  main: WidgetId[];
  side: WidgetId[];
};

export const HOME_LAYOUT: HomeLayout = {
  metrics: ["visitors", "searchClicks", "gaUsers", "pageviews"],
  main: ["traffic", "worldMap", "searchTrend", "seoScore", "heatmap"],
  side: ["livePages", "topPages", "searchQueries", "gaChannels", "searchOpportunities", "searchRankings", "gaKeyEvents"],
};
