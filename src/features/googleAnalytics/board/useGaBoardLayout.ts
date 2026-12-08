import { useCallback, useEffect, useMemo, useRef } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import type { DockviewApi, SerializedDockview } from "dockview-react";
import { useGetGoogleAnalyticsBoardQuery, useSaveGoogleAnalyticsBoardMutation } from "@/app/store/api";
import { useDemo } from "@/features/demo/context";
import { usePermissions } from "@/features/workspace/context";
import { notifyError } from "@/shared/lib/notify";
import { asSerializedBoard, clearLegacyBoard, readLegacyBoard } from "@/features/googleAnalytics/board/gaBoardStorage";

export type GaSaveState = "idle" | "saving" | "saved";

export type GaBoardLayout = {
  loading: boolean;
  saved: SerializedDockview | null;
  canEdit: boolean;
  saveState: GaSaveState;
  save: (api: DockviewApi) => void;
};

export function useGaBoardLayout(workspaceId: string): GaBoardLayout {
  const { demo } = useDemo();
  const { canEdit: role } = usePermissions();
  const canEdit = role && !demo;
  const query = useGetGoogleAnalyticsBoardQuery(demo ? skipToken : workspaceId);
  const [saveBoard, saveResult] = useSaveGoogleAnalyticsBoardMutation();
  const migrated = useRef(false);

  const fromServer = query.currentData ? asSerializedBoard(query.currentData.layout) : null;
  const hasServerRow = Boolean(query.currentData?.updatedAt);
  const legacy = useMemo(
    () => (query.currentData && !hasServerRow ? readLegacyBoard(workspaceId) : null),
    [query.currentData, hasServerRow, workspaceId],
  );

  useEffect(() => {
    if (!legacy || !canEdit || migrated.current) return;
    migrated.current = true;
    saveBoard({ workspaceId, layout: legacy as unknown as Record<string, unknown> })
      .unwrap()
      .then(() => clearLegacyBoard(workspaceId))
      .catch(() => undefined);
  }, [legacy, canEdit, saveBoard, workspaceId]);

  const writable = canEdit && !query.isError;
  const save = useCallback(
    (api: DockviewApi) => {
      if (!writable) return;
      saveBoard({ workspaceId, layout: api.toJSON() as unknown as Record<string, unknown> })
        .unwrap()
        .catch((e) => notifyError(e, "Couldn't save the board layout"));
    },
    [writable, saveBoard, workspaceId],
  );

  const saveState: GaSaveState = saveResult.isLoading ? "saving" : saveResult.isSuccess ? "saved" : "idle";

  return {
    loading: !demo && !query.currentData && !query.isError,
    saved: fromServer ?? legacy,
    canEdit,
    saveState,
    save,
  };
}
