import type { WorkspaceOption } from "@/features/connectors/components/WorkspaceSelect";
import { ALL_WORKSPACES, type AuthorizationRequest } from "./connectorApi";

export function workspaceOptions(request: AuthorizationRequest): WorkspaceOption[] {
  const each = request.workspaces.map((w) => ({ id: w.id, name: w.name, role: w.role }));
  if (!request.allowAll || each.length < 2) return each;
  const all = { id: ALL_WORKSPACES, name: "All workspaces", role: `${each.length} workspaces, including ones you join later` };
  return [all, ...each];
}
