import type { GoogleAnalyticsField, GoogleAnalyticsFields } from "@/shared/types";

type FieldRow = [id: string, label: string, category: string, type?: string];

const DIMENSIONS: FieldRow[] = [
  ["date", "Date", "Time"],
  ["dayOfWeek", "Day of week", "Time"],
  ["hour", "Hour", "Time"],
  ["sessionDefaultChannelGroup", "Session default channel group", "Traffic source"],
  ["sessionSourceMedium", "Session source / medium", "Traffic source"],
  ["sessionCampaignName", "Session campaign", "Traffic source"],
  ["pagePath", "Page path", "Page / screen"],
  ["pageTitle", "Page title", "Page / screen"],
  ["landingPage", "Landing page", "Page / screen"],
  ["country", "Country", "Geography"],
  ["city", "City", "Geography"],
  ["deviceCategory", "Device category", "Platform / device"],
  ["browser", "Browser", "Platform / device"],
  ["operatingSystem", "Operating system", "Platform / device"],
  ["eventName", "Event name", "Event"],
  ["newVsReturning", "New / returning", "User"],
];

const METRICS: FieldRow[] = [
  ["activeUsers", "Active users", "User", "TYPE_INTEGER"],
  ["newUsers", "New users", "User", "TYPE_INTEGER"],
  ["sessions", "Sessions", "Session", "TYPE_INTEGER"],
  ["engagementRate", "Engagement rate", "Session", "TYPE_FLOAT"],
  ["averageSessionDuration", "Average session duration", "Session", "TYPE_SECONDS"],
  ["screenPageViews", "Views", "Page / screen", "TYPE_INTEGER"],
  ["eventCount", "Event count", "Event", "TYPE_INTEGER"],
  ["keyEvents", "Key events", "Event", "TYPE_FLOAT"],
];

function field([id, label, category, type]: FieldRow): GoogleAnalyticsField {
  return { id, label, category, description: "", custom: false, ...(type ? { type } : {}) };
}

function ownField([id, label, , type]: FieldRow): GoogleAnalyticsField {
  return { ...field([id, label, "Custom", type]), custom: true };
}

export const DEMO_GA_FIELDS: Pick<GoogleAnalyticsFields, "dimensions" | "metrics"> = {
  dimensions: [...DIMENSIONS.map(field), ownField(["customEvent:plan_name", "Plan name", "Custom"])],
  metrics: [...METRICS.map(field), ownField(["customEvent:seats", "Seats", "Custom", "TYPE_INTEGER"])],
};
