import { GA_CATALOG_BY_ID, type GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { isWidgetSpec, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GA_FORMER_NAMES } from "@/features/googleAnalytics/board/gaFormerNames";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";

type DockNode = { size?: number; data?: DockNode[] | { views?: unknown } };

type DockLayout = {
  grid: { root?: DockNode; width?: number; orientation?: string };
  panels: Record<string, { params?: { spec?: unknown } } | undefined>;
};

type PlacedPanel = { id: string; share: number };

const UNKNOWN_SHARE = 0.5;

export function isDockLayout(value: unknown): value is DockLayout {
  const layout = value as Partial<DockLayout> | null;
  return Boolean(layout && typeof layout === "object" && layout.grid && layout.panels);
}

function placedPanels(node: DockNode, horizontal: boolean, width: number, total: number): PlacedPanel[] {
  if (Array.isArray(node.data)) {
    return node.data.flatMap((child) =>
      placedPanels(child, !horizontal, horizontal ? (child.size ?? width) : width, total),
    );
  }
  const views = Array.isArray(node.data?.views) ? node.data.views : [];
  return views
    .filter((id): id is string => typeof id === "string")
    .map((id) => ({ id, share: total ? width / total : UNKNOWN_SHARE }));
}

function spanFor(spec: GaWidgetSpec, share: number): GaSpan {
  if (share > 0.8) return 3;
  if (share > 0.55) return 2;
  return GA_CATALOG_BY_ID[spec.widget].kind === "time" ? 2 : 1;
}

function modernSpec(spec: GaWidgetSpec, share: number): GaWidgetSpec {
  const { widget, metric, view, top, custom } = spec;
  const name = spec.name === GA_FORMER_NAMES[widget] ? GA_CATALOG_BY_ID[widget].name : spec.name;
  return { widget, name, metric, view, top, span: spanFor(spec, share), ...(custom ? { custom } : {}) };
}

export function widgetsFromDock(layout: DockLayout): GaBoardWidget[] {
  const { root, width = 0, orientation } = layout.grid;
  const placed = root ? placedPanels(root, orientation === "HORIZONTAL", width, width) : [];
  const known = new Set(placed.map((panel) => panel.id));
  const missed = Object.keys(layout.panels)
    .filter((id) => !known.has(id))
    .map((id) => ({ id, share: UNKNOWN_SHARE }));
  return [...placed, ...missed].flatMap(({ id, share }) => {
    const spec = layout.panels[id]?.params?.spec;
    return isWidgetSpec(spec) ? [{ id, spec: modernSpec(spec, share) }] : [];
  });
}
