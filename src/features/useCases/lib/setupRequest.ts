import type { UseCaseId } from "@/shared/types";

export type SetupUpdate =
  | { workspaceId: string; useCases: UseCaseId[] }
  | { workspaceId: string; stepId: string; done: boolean }
  | { workspaceId: string; dismissed: boolean };

export function setupRequest(update: SetupUpdate) {
  const base = `/api/workspaces/${update.workspaceId}/setup`;
  if ("useCases" in update) return { url: `${base}/use-cases`, method: "PUT", body: { useCases: update.useCases } };
  if ("stepId" in update) {
    return { url: `${base}/steps/${encodeURIComponent(update.stepId)}`, method: "PUT", body: { done: update.done } };
  }
  return { url: `${base}/dismissed`, method: "PUT", body: { dismissed: update.dismissed } };
}
