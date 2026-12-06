import type { DockviewApi, SerializedDockview } from "dockview-react";
import { isWidgetSpec, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

const KEY_PREFIX = "quantalog:ga-board:v4:";

function storageKey(workspaceId: string): string {
  return `${KEY_PREFIX}${workspaceId}`;
}

function readSaved(workspaceId: string): SerializedDockview | null {
  try {
    const raw = localStorage.getItem(storageKey(workspaceId));
    return raw ? (JSON.parse(raw) as SerializedDockview) : null;
  } catch {
    return null;
  }
}

function savedSpecs(saved: SerializedDockview): GaWidgetSpec[] {
  return Object.values(saved.panels ?? {})
    .map((panel) => (panel.params as { spec?: unknown } | undefined)?.spec)
    .filter(isWidgetSpec);
}

export type GaRestoreResult = "restored" | "cleared" | "none";

export function saveBoard(workspaceId: string, api: DockviewApi) {
  try {
    localStorage.setItem(storageKey(workspaceId), JSON.stringify(api.toJSON()));
  } catch {
    return;
  }
}

export function restoreBoard(workspaceId: string, api: DockviewApi): GaRestoreResult {
  const saved = readSaved(workspaceId);
  if (!saved) return "none";
  if (savedSpecs(saved).length === 0) return "cleared";
  try {
    api.fromJSON(saved);
    return api.totalPanels > 0 ? "restored" : "none";
  } catch {
    api.clear();
    return "none";
  }
}

export function savedBoardHeight(workspaceId: string): number | null {
  const height = readSaved(workspaceId)?.grid?.height;
  return typeof height === "number" && height > 0 ? height : null;
}

export function hasSavedBoard(workspaceId: string): boolean {
  return readSaved(workspaceId) !== null;
}

export function savedBoardSpecs(workspaceId: string): GaWidgetSpec[] {
  const saved = readSaved(workspaceId);
  return saved ? savedSpecs(saved).sort((a, b) => a.row - b.row) : [];
}
