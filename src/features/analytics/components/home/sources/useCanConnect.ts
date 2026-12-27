import { useCallback } from "react";
import type { SourceId } from "@/features/connectData/lib/sources";
import { usePermissions } from "@/features/workspace/context";

export function useCanConnect() {
  const { canAdmin, canEdit } = usePermissions();
  return useCallback((source: SourceId) => (source === "script" ? canEdit : canAdmin), [canAdmin, canEdit]);
}
