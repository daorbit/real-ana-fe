import { GA_CATALOG_BY_ID } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { specFromCatalog } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";

const DEFAULT_WIDGETS = ["channels", "devices", "pages", "newVsReturning", "countries", "landingPages"];

export function widgetsFromIds(ids: string[]): GaBoardWidget[] {
  return [...new Set(ids)].flatMap((id) => {
    const item = GA_CATALOG_BY_ID[id];
    return item ? [{ id: `start-${id}`, spec: specFromCatalog(item) }] : [];
  });
}

export function defaultBoard(): GaBoardWidget[] {
  return widgetsFromIds(DEFAULT_WIDGETS);
}
