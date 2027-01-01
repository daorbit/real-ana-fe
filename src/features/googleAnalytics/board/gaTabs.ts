import { GA_TOPICS, popularIn, type GaTopic } from "@/features/googleAnalytics/board/gaTopics";
import { specFromCatalog, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

export type GaTab = "board" | GaTopic;

export const GA_TABS_ID = "google-analytics";

export const GA_TABS: { id: GaTab; label: string }[] = [
  { id: "board", label: "My board" },
  ...GA_TOPICS.map(({ id, label }) => ({ id, label })),
];

const TOPIC_SPECS = Object.fromEntries(
  GA_TOPICS.map(({ id }) => [id, popularIn(id).map(specFromCatalog)]),
) as Record<GaTopic, GaWidgetSpec[]>;

export function gaTabOf(value: string | null): GaTab {
  return GA_TABS.find((tab) => tab.id === value)?.id ?? "board";
}

export function topicSpecs(topic: GaTopic): GaWidgetSpec[] {
  return TOPIC_SPECS[topic];
}
