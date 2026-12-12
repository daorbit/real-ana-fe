import type { DockviewApi, IDockviewPanel } from "dockview-react";
import {
  arrangeAllRows,
  arrangeRowItems,
  lastRowOf,
  nextSlot,
  rowHeightOf,
  totalHeightOf,
  type DockRowItem,
} from "@/shared/dock/dockRows";
import {
  addedWidgetsOf,
  catalogItemOf,
  isWidgetSpec,
  newPanelId,
  reportDimensionsOf,
  type GaWidgetSpec,
} from "@/features/googleAnalytics/board/gaWidgetSpec";

export const GA_PANEL = "gaWidget";
export const GA_TAB = "gaTab";

export const EMPTY_HEIGHT = 460;

export type GaPanelParams = { spec: GaWidgetSpec };

export function panelSpec(panel: IDockviewPanel | undefined): GaWidgetSpec | null {
  const params = (panel?.params ?? panel?.api.getParameters()) as Partial<GaPanelParams> | undefined;
  const spec = params?.spec;
  return isWidgetSpec(spec) ? spec : null;
}

function specHeight(spec: GaWidgetSpec): number {
  const kind = catalogItemOf(spec)?.kind;
  if (kind === "overview" || kind === "joined") return 420;
  return kind === "time" ? 380 : 360;
}

function rowItems(api: DockviewApi): DockRowItem[] {
  return api.panels.flatMap((panel) => {
    const spec = panelSpec(panel);
    return spec ? [{ panel, row: spec.row, span: spec.span, height: specHeight(spec) }] : [];
  });
}

export function lastRow(api: DockviewApi): number {
  return lastRowOf(rowItems(api));
}

export function arrangeRow(api: DockviewApi, row: number) {
  arrangeRowItems(api, rowItems(api), row);
}

export function newRowHeight(api: DockviewApi, row: number): number {
  return rowHeightOf(rowItems(api), row);
}

export function boardHeight(api: DockviewApi): number {
  return totalHeightOf(rowItems(api), EMPTY_HEIGHT);
}

export function arrangeRows(api: DockviewApi) {
  arrangeAllRows(api, rowItems(api));
}

export function addWidget(api: DockviewApi, spec: GaWidgetSpec): IDockviewPanel {
  const { row, position } = nextSlot(rowItems(api), spec.span);
  return api.addPanel<GaPanelParams>({
    id: newPanelId(),
    component: GA_PANEL,
    tabComponent: GA_TAB,
    title: spec.name,
    params: { spec: { ...spec, row } },
    ...(position ? { position } : {}),
  });
}

export function reportDimensions(api: DockviewApi): string {
  return reportDimensionsOf(api.panels.map(panelSpec));
}

export function addedWidgets(api: DockviewApi): string {
  return addedWidgetsOf(api.panels.map(panelSpec));
}
