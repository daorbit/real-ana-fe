import { useCallback, useEffect, useMemo, useRef } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetGoogleAnalyticsBoardQuery, useSaveGoogleAnalyticsBoardMutation } from "@/app/store/api";
import { useDemo } from "@/features/demo/context";
import { usePermissions } from "@/features/workspace/context";
import { notifyError } from "@/shared/lib/notify";
import {
  clearLegacyBoard,
  layoutFromWidgets,
  readLegacyBoard,
  widgetsFromLayout,
} from "@/features/googleAnalytics/board/gaBoardStorage";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";

export type GaSaveState = "idle" | "saving" | "saved";

export type GaBoardLayout = {
  loading: boolean;
  saved: GaBoardWidget[] | null;
  firstVisit: boolean;
  canEdit: boolean;
  saveState: GaSaveState;
  save: (widgets: GaBoardWidget[]) => void;
};

export function useGaBoardLayout(workspaceId: string): GaBoardLayout {
  const { demo } = useDemo();
  const role = usePermissions().canEdit;
  const query = useGetGoogleAnalyticsBoardQuery(demo ? skipToken : workspaceId);
  const [saveBoard, saveResult] = useSaveGoogleAnalyticsBoardMutation();
  const migrated = useRef(false);
  const board = query.currentData;
  const writable = role && !demo && Boolean(board);

  const saved = useMemo(() => {
    if (!board) return null;
    return widgetsFromLayout(board.layout) ?? (board.updatedAt ? [] : readLegacyBoard(workspaceId));
  }, [board, workspaceId]);
  const fromBrowser = board && !board.updatedAt ? saved : null;

  useEffect(() => {
    if (query.isError) notifyError(query.error, "Couldn't load your board");
  }, [query.isError, query.error]);

  useEffect(() => {
    if (!fromBrowser || !writable || migrated.current) return;
    migrated.current = true;
    saveBoard({ workspaceId, layout: layoutFromWidgets(fromBrowser) })
      .unwrap()
      .then(() => clearLegacyBoard(workspaceId))
      .catch(() => undefined);
  }, [fromBrowser, writable, saveBoard, workspaceId]);

  const save = useCallback(
    (widgets: GaBoardWidget[]) => {
      if (!writable) return;
      saveBoard({ workspaceId, layout: layoutFromWidgets(widgets) })
        .unwrap()
        .catch((e) => notifyError(e, "Couldn't save your board"));
    },
    [writable, saveBoard, workspaceId],
  );

  return {
    loading: !demo && !board && !query.isError,
    saved,
    firstVisit: writable && saved === null,
    canEdit: demo || writable,
    saveState: saveResult.isLoading ? "saving" : saveResult.isSuccess ? "saved" : "idle",
    save,
  };
}
