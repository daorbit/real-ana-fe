export type SourceWidgetId = `ga${string}` | `search${string}`;

export type BoardLayout = {
  kpis: SourceWidgetId[];
  lead: SourceWidgetId[];
  more: SourceWidgetId[];
};

const GOOGLE_ANALYTICS: BoardLayout = {
  kpis: ["gaUsers", "gaSessions", "gaKeyEventTotal", "gaEngagement"],
  lead: ["gaTrend", "gaChannels"],
  more: ["gaPages", "gaCountries"],
};

const SEARCH: BoardLayout = {
  kpis: ["searchClicks", "searchImpressions", "searchCtr", "searchPosition"],
  lead: ["searchTrend", "searchQueries"],
  more: ["searchPages"],
};

const BOTH: BoardLayout = {
  kpis: ["gaUsers", "gaSessions", "gaKeyEventTotal", "searchClicks"],
  lead: ["gaTrend", "searchQueries"],
  more: ["gaChannels", "gaPages"],
};

export function boardLayoutFor(showsGa: boolean, showsSearch: boolean): BoardLayout | null {
  if (showsGa && showsSearch) return BOTH;
  if (showsGa) return GOOGLE_ANALYTICS;
  return showsSearch ? SEARCH : null;
}
