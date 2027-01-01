import { isDockLayout, widgetsFromDock } from "@/features/googleAnalytics/board/gaBoardLegacy";
import { isBoardWidget, isComplete, type GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";

const LAYOUT_VERSION = 2;
const LEGACY_KEY_PREFIX = "quantalog:ga-board:v4:";

function legacyKey(workspaceId: string): string {
  return `${LEGACY_KEY_PREFIX}${workspaceId}`;
}

export function widgetsFromLayout(layout: unknown): GaBoardWidget[] | null {
  if (isDockLayout(layout)) return widgetsFromDock(layout);
  const widgets = (layout as { widgets?: unknown } | null)?.widgets;
  return Array.isArray(widgets) ? widgets.filter(isBoardWidget) : null;
}

export function layoutFromWidgets(widgets: GaBoardWidget[]): Record<string, unknown> {
  return { version: LAYOUT_VERSION, widgets: widgets.filter((widget) => isComplete(widget.spec)) };
}

export function readLegacyBoard(workspaceId: string): GaBoardWidget[] | null {
  try {
    const raw = localStorage.getItem(legacyKey(workspaceId));
    return raw ? widgetsFromLayout(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function clearLegacyBoard(workspaceId: string) {
  try {
    localStorage.removeItem(legacyKey(workspaceId));
  } catch {
    return;
  }
}
