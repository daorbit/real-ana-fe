import type { GaField } from "@/features/googleAnalytics/lib/gaCustomReport";

export const GA_COMMON_FILTERS: GaField[] = [
  { id: "country", label: "Country" },
  { id: "city", label: "City" },
  { id: "deviceCategory", label: "Device" },
  { id: "sessionDefaultChannelGroup", label: "Channel" },
  { id: "sessionSource", label: "Source" },
  { id: "sessionSourceMedium", label: "Source / medium" },
  { id: "sessionCampaignName", label: "Campaign" },
  { id: "pagePath", label: "Page path" },
  { id: "landingPage", label: "Landing page" },
  { id: "hostName", label: "Hostname" },
  { id: "browser", label: "Browser" },
  { id: "operatingSystem", label: "Operating system" },
  { id: "language", label: "Language" },
  { id: "newVsReturning", label: "New or returning" },
  { id: "eventName", label: "Event name" },
];

const LABELS = new Map(GA_COMMON_FILTERS.map((f) => [f.id, f.label]));

export function filterLabel(id: string): string {
  return LABELS.get(id) ?? id.replace(/^custom\w*:/, "").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
}
