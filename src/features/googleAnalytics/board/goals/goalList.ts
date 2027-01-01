export type GaGoal = { id: string; label: string; hint: string; widgets: string[] };

export const GA_GOALS: GaGoal[] = [
  {
    id: "visitors",
    label: "Get more visitors",
    hint: "Where they come from, day by day",
    widgets: ["channels", "campaigns", "dailyVisits", "sources"],
  },
  {
    id: "leads",
    label: "Get more leads",
    hint: "Sign-ups, forms and what brought them",
    widgets: ["leadEvents", "events", "revenueSources"],
  },
  {
    id: "pages",
    label: "See which pages work",
    hint: "Most read, first opened and broken",
    widgets: ["pages", "landingPages", "pageEngagement", "notFoundPages"],
  },
  {
    id: "people",
    label: "Know my visitors",
    hint: "Countries, devices and busy days",
    widgets: ["countries", "devices", "newVsReturning", "weekdays"],
  },
  {
    id: "ads",
    label: "Check my Google Ads",
    hint: "Cost, results and wasted searches",
    widgets: ["adsCampaigns", "adsWastedQueries"],
  },
  {
    id: "ai",
    label: "Show up in search and AI",
    hint: "Visits from Google, ChatGPT and others",
    widgets: ["aiReferrals", "organicPages", "searchPages"],
  },
];

export function goalWidgetIds(picked: string[]): string[] {
  return GA_GOALS.filter((goal) => picked.includes(goal.id)).flatMap((goal) => goal.widgets);
}
