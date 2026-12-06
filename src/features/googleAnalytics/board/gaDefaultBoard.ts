import type { DockviewApi } from "dockview-react";
import { GA_CATALOG_BY_ID, type GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { specFromCatalog, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { addWidget } from "@/features/googleAnalytics/board/gaDock";

const DEFAULT_WIDGETS: { id: string; span: GaSpan }[] = [
  { id: "keyMetrics", span: 4 },
  { id: "dailyVisits", span: 2 },
  { id: "events", span: 2 },
  { id: "cityScreens", span: 2 },
  { id: "channels", span: 2 },
  { id: "pages", span: 2 },
  { id: "devices", span: 2 },
];

export function defaultBoardSpecs(): GaWidgetSpec[] {
  return DEFAULT_WIDGETS.flatMap(({ id, span }) => {
    const item = GA_CATALOG_BY_ID[id];
    return item ? [{ ...specFromCatalog(item), span }] : [];
  });
}

export function buildDefaultBoard(api: DockviewApi) {
  api.clear();
  for (const spec of defaultBoardSpecs()) addWidget(api, spec);
}
