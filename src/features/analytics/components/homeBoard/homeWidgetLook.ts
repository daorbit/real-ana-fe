import { WIDGET_MAP, type WidgetId } from "@/features/analytics/widgetCatalog";
import { useCaseTone, type UseCaseTone } from "@/features/useCases/lib/useCases";
import type { UseCaseId } from "@/shared/types";

export type RefreshSource = "stats" | "live" | "search" | "ga" | "seo";
export type WidgetSource = "quantalog" | "search" | "ga" | "seo";

export type WidgetLook = {
  label: string;
  subtitle: string;
  refresh: RefreshSource | null;
  source: WidgetSource;
  tone: UseCaseTone;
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

const UNREFRESHABLE = new Set<WidgetId>(["targets", "myTasks", "leads", "invoices"]);

function refreshOf(id: WidgetId): RefreshSource | null {
  const group = WIDGET_MAP[id]?.group;
  if (UNREFRESHABLE.has(id)) return null;
  if (id === "live" || id === "livePages") return "live";
  if (id === "seoScore") return "seo";
  if (group === "Search") return "search";
  if (group === "Google Analytics") return "ga";
  return "stats";
}

const WIDGET_USE_CASE: Partial<Record<WidgetId, UseCaseId>> = {
  leads: "leads",
  invoices: "invoices",
  myTasks: "team",
  seoScore: "seo",
  clicks: "conversion",
  scrollDepth: "conversion",
  landingPages: "conversion",
};

function useCaseOf(id: WidgetId): UseCaseId {
  return WIDGET_USE_CASE[id] ?? (WIDGET_MAP[id]?.group === "Search" ? "seo" : "traffic");
}

export function widgetLook(id: WidgetId): WidgetLook {
  const meta = WIDGET_MAP[id];
  const refresh = refreshOf(id);
  return {
    label: meta?.label ?? id,
    subtitle: meta?.description ?? "",
    refresh,
    source: sourceOf(refresh),
    tone: useCaseTone(useCaseOf(id)),
  };
}
