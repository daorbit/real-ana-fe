import { catalogItemOf, isWidgetSpec, newWidgetId, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

export type GaBoardWidget = { id: string; spec: GaWidgetSpec };

export const GA_BOARD_LIMIT = 60;

export function toWidget(spec: GaWidgetSpec): GaBoardWidget {
  return { id: newWidgetId(), spec };
}

export function isBoardWidget(value: unknown): value is GaBoardWidget {
  const widget = value as Partial<GaBoardWidget> | null;
  return Boolean(widget && typeof widget.id === "string" && isWidgetSpec(widget.spec));
}

export function isComplete(spec: GaWidgetSpec): boolean {
  const item = catalogItemOf(spec);
  return Boolean(item && (!item.custom || item.report));
}

export function specsOf(widgets: GaBoardWidget[]): GaWidgetSpec[] {
  return widgets.map((widget) => widget.spec);
}

export function insertWidget(widgets: GaBoardWidget[], widget: GaBoardWidget, index = widgets.length): GaBoardWidget[] {
  return [...widgets.slice(0, index), widget, ...widgets.slice(index)];
}

export function moveWidget(widgets: GaBoardWidget[], id: string, index: number): GaBoardWidget[] {
  const from = widgets.findIndex((widget) => widget.id === id);
  const to = Math.max(0, Math.min(widgets.length - 1, index));
  if (from < 0 || from === to) return widgets;
  const rest = widgets.filter((widget) => widget.id !== id);
  return insertWidget(rest, widgets[from], to);
}
