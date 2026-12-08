import type { DockviewApi, SerializedDockview } from "dockview-react";
import { isWidgetSpec, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

const LEGACY_KEY_PREFIX = "quantalog:ga-board:v4:";

function legacyKey(workspaceId: string): string {
  return `${LEGACY_KEY_PREFIX}${workspaceId}`;
}

export function asSerializedBoard(value: unknown): SerializedDockview | null {
  const board = value as Partial<SerializedDockview> | null;
  return board && typeof board === "object" && board.grid && board.panels ? (board as SerializedDockview) : null;
}

export function readLegacyBoard(workspaceId: string): SerializedDockview | null {
  try {
    const raw = localStorage.getItem(legacyKey(workspaceId));
    return raw ? asSerializedBoard(JSON.parse(raw)) : null;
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

export function boardSpecs(saved: SerializedDockview): GaWidgetSpec[] {
  return Object.values(saved.panels ?? {})
    .map((panel) => (panel.params as { spec?: unknown } | undefined)?.spec)
    .filter(isWidgetSpec);
}

export type GaRestoreResult = "restored" | "cleared" | "none";

export function restoreBoard(api: DockviewApi, saved: SerializedDockview | null): GaRestoreResult {
  if (!saved) return "none";
  if (boardSpecs(saved).length === 0) return "cleared";
  try {
    api.fromJSON(saved);
    return api.totalPanels > 0 ? "restored" : "none";
  } catch {
    api.clear();
    return "none";
  }
}

export function savedBoardHeight(saved: SerializedDockview | null): number | null {
  const height = saved?.grid?.height;
  return typeof height === "number" && height > 0 ? height : null;
}

export function orderedBoardSpecs(saved: SerializedDockview): GaWidgetSpec[] {
  return boardSpecs(saved).sort((a, b) => a.row - b.row);
}
