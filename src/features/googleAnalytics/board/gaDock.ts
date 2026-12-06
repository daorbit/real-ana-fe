import type { AddPanelPositionOptions, DockviewApi, DockviewTheme, IDockviewPanel } from "dockview-react";
import {
  catalogItemOf,
  isWidgetSpec,
  newPanelId,
  reportDimensionsOf,
  type GaWidgetSpec,
} from "@/features/googleAnalytics/board/gaWidgetSpec";

export const GA_PANEL = "gaWidget";
export const GA_TAB = "gaTab";

const GAP = 0;
export const EMPTY_HEIGHT = 460;

export const GA_DOCK_THEME: DockviewTheme = {
  name: "quantalog",
  className: "dockview-theme-quantalog",
  gap: GAP,
  dndOverlayMounting: "relative",
  dndPanelOverlay: "group",
  dndTabIndicator: "line",
};

export type GaPanelParams = { spec: GaWidgetSpec };

type Placed = { panel: IDockviewPanel; spec: GaWidgetSpec };

export function panelSpec(panel: IDockviewPanel | undefined): GaWidgetSpec | null {
  const params = (panel?.params ?? panel?.api.getParameters()) as Partial<GaPanelParams> | undefined;
  const spec = params?.spec;
  return isWidgetSpec(spec) ? spec : null;
}

function placed(api: DockviewApi): Placed[] {
  return api.panels.flatMap((panel) => {
    const spec = panelSpec(panel);
    return spec ? [{ panel, spec }] : [];
  });
}

export const MIN_BOARD_HEIGHT = 240;

function specHeight(spec: GaWidgetSpec): number {
  const kind = catalogItemOf(spec)?.kind;
  return kind === "overview" ? 420 : kind === "time" ? 380 : 360;
}

function rowHeight(specs: GaWidgetSpec[]): number {
  return Math.max(...specs.map(specHeight));
}

export function lastRow(api: DockviewApi): number {
  const rows = placed(api).map((item) => item.spec.row);
  return rows.length ? Math.max(...rows) : -1;
}

export function arrangeRow(api: DockviewApi, row: number) {
  const items = placed(api).filter((item) => item.spec.row === row);
  if (items.length === 0) return;
  const height = rowHeight(items.map((item) => item.spec));
  const units = items.reduce((sum, item) => sum + item.spec.span, 0);
  const total = units < 4 ? 4 : units;
  items.forEach(({ panel, spec }) => panel.group.api.setSize({ width: Math.round((api.width * spec.span) / total), height }));
}

export function newRowHeight(api: DockviewApi, row: number): number {
  const specs = placed(api)
    .filter((item) => item.spec.row === row)
    .map((item) => item.spec);
  return specs.length ? rowHeight(specs) : 0;
}
function rowsOf(items: Placed[]): Placed[][] {
  const byRow = new Map<number, Placed[]>();
  for (const item of items) byRow.set(item.spec.row, [...(byRow.get(item.spec.row) ?? []), item]);
  return [...byRow.keys()].sort((a, b) => a - b).map((row) => byRow.get(row) ?? []);
}

export function boardHeight(api: DockviewApi): number {
  const rows = rowsOf(placed(api));
  if (rows.length === 0) return EMPTY_HEIGHT;
  return rows.reduce((sum, row) => sum + rowHeight(row.map((r) => r.spec)), 0) + GAP * (rows.length - 1);
}

export function arrangeRows(api: DockviewApi) {
  for (const row of rowsOf(placed(api))) {
    const height = rowHeight(row.map((r) => r.spec));
    const units = row.reduce((sum, r) => sum + r.spec.span, 0);
    const total = units < 4 ? 4 : units;
    row.forEach(({ panel, spec }) => panel.group.api.setSize({ width: Math.round((api.width * spec.span) / total), height }));
  }
}

export function addWidget(api: DockviewApi, spec: GaWidgetSpec): IDockviewPanel {
  const items = placed(api);
  const lastRow = items.length ? Math.max(...items.map((i) => i.spec.row)) : -1;
  const inRow = items.filter((i) => i.spec.row === lastRow);
  const used = inRow.reduce((sum, i) => sum + i.spec.span, 0);
  const fits = lastRow >= 0 && spec.span < 4 && used + spec.span <= 4;
  const row = fits ? lastRow : lastRow + 1;
  const position: AddPanelPositionOptions | undefined = fits
    ? { referencePanel: inRow[inRow.length - 1].panel, direction: "right" }
    : items.length
      ? { direction: "below" }
      : undefined;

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
