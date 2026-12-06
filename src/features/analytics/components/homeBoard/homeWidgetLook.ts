import type { LucideIcon } from "lucide-react";
import { widgetIcon } from "@/features/dashboards/widgetIcons";
import { WIDGET_MAP, type WidgetId } from "@/features/analytics/widgetCatalog";
import { listSources, metricSources } from "@/features/analytics/components/widgets/widgetSources";
import { toRankTone, type RankTone } from "@/shared/ui/rank/tones";

export type RefreshSource = "stats" | "live" | "search" | "ga" | "seo";
export type WidgetSource = "quantalog" | "search" | "ga" | "seo";

export type WidgetLook = {
  label: string;
  subtitle: string;
  icon: LucideIcon;
  tone: RankTone;
  refresh: RefreshSource | null;
  source: WidgetSource;
};

export const SOURCE_LABELS: Record<WidgetSource, string> = {
  quantalog: "Quantalog",
  search: "Search Console",
  ga: "GA4",
  seo: "Quantalog SEO",
};

function sourceOf(refresh: RefreshSource | null): WidgetSource {
  if (refresh === "search" || refresh === "ga" || refresh === "seo") return refresh;
  return "quantalog";
}

const TONES: Partial<Record<WidgetId, RankTone>> = {
  traffic: "indigo",
  livePages: "emerald",
  worldMap: "blue",
  clicks: "pink",
  heatmap: "amber",
  seoScore: "teal",
  targets: "violet",
  scrollDepth: "cyan",
  landingPages: "cyan",
  outbound: "orange",
  errors: "rose",
  myTasks: "violet",
  leads: "orange",
  invoices: "emerald",
};

const GROUP_TONES: Record<string, RankTone> = {
  Search: "blue",
  "Google Analytics": "orange",
  Workspace: "violet",
};

const UNREFRESHABLE = new Set<WidgetId>(["targets", "myTasks", "leads", "invoices"]);

const METRICS = metricSources(null, 0, 0);
const LISTS = listSources(null);

function toneOf(id: WidgetId): RankTone {
  const group = WIDGET_MAP[id]?.group ?? "";
  return (
    TONES[id] ??
    (METRICS[id] ? toRankTone(METRICS[id].color) : undefined) ??
    LISTS[id]?.tone ??
    GROUP_TONES[group] ??
    "teal"
  );
}

function refreshOf(id: WidgetId): RefreshSource | null {
  const group = WIDGET_MAP[id]?.group;
  if (UNREFRESHABLE.has(id)) return null;
  if (id === "live" || id === "livePages") return "live";
  if (id === "seoScore") return "seo";
  if (group === "Search") return "search";
  if (group === "Google Analytics") return "ga";
  return "stats";
}

export function widgetLook(id: WidgetId): WidgetLook {
  const meta = WIDGET_MAP[id];
  const refresh = refreshOf(id);
  return {
    label: meta?.label ?? id,
    subtitle: meta?.description ?? "",
    icon: widgetIcon(id),
    tone: toneOf(id),
    refresh,
    source: sourceOf(refresh),
  };
}
