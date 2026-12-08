import "dockview-react/dist/styles/dockview.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { DockviewReact, type DockviewApi, type DockviewReadyEvent } from "dockview-react";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import {
  EMPTY_HEIGHT,
  GA_PANEL,
  addedWidgets,
  GA_TAB,
  arrangeRow,
  arrangeRows,
  boardHeight,
  lastRow,
  newRowHeight,
  reportDimensions,
} from "@/features/googleAnalytics/board/gaDock";
import { restoreBoard, saveBoard, savedBoardHeight } from "@/features/googleAnalytics/board/gaBoardStorage";
import { buildDefaultBoard } from "@/features/googleAnalytics/board/gaDefaultBoard";
import { QUANTALOG_DOCK_THEME } from "@/shared/dock/dockTheme";
import { setBoardHeight } from "@/shared/dock/boardSize";
import { useBoardResize } from "@/shared/dock/useBoardResize";
import { GaPanel } from "@/features/googleAnalytics/board/GaPanel";
import { GaPanelTab } from "@/features/googleAnalytics/board/GaPanelTab";
import { GaPanelActions } from "@/features/googleAnalytics/board/GaPanelActions";
import { GaBoardEmpty } from "@/features/googleAnalytics/board/GaBoardEmpty";
import classes from "@/shared/dock/dock.module.css";

const COMPONENTS = { [GA_PANEL]: GaPanel };
const TABS = { [GA_TAB]: GaPanelTab };
const SAVE_DELAY_MS = 400;

type Props = {
  onApi: (api: DockviewApi | null) => void;
  onDims: (dims: string) => void;
  onWidgets: (widgets: string) => void;
  onCount: (count: number) => void;
};

type Ready = { api: DockviewApi; restored: boolean };

export function GaBoard({ onApi, onDims, onWidgets, onCount }: Props) {
  const { source } = useGaBoard();
  const workspaceId = source.workspaceId;
  const boardRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<Ready | null>(null);
  const [count, setCount] = useState(0);
  const api = ready?.api ?? null;

  const save = useCallback(() => {
    if (api) saveBoard(workspaceId, api);
  }, [api, workspaceId]);
  const startResize = useBoardResize(boardRef, api, save);

  const onReady = useCallback(
    ({ api: dock }: DockviewReadyEvent) => {
      const height = savedBoardHeight(workspaceId);
      if (height) setBoardHeight(boardRef.current, dock, height);
      const restored = restoreBoard(workspaceId, dock);
      if (restored === "none") buildDefaultBoard(dock);
      setReady({ api: dock, restored: restored === "restored" && Boolean(height) });
    },
    [workspaceId],
  );

  useEffect(() => {
    if (!ready) return;
    const { api: dock, restored } = ready;
    const el = boardRef.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let known = dock.totalPanels;
    let rows = lastRow(dock);

    const sync = () => {
      onDims(reportDimensions(dock));
      onWidgets(addedWidgets(dock));
      onCount(dock.totalPanels);
      setCount(dock.totalPanels);
    };
    const settle = () => {
      const total = dock.totalPanels;
      const last = lastRow(dock);
      if (total === 0) {
        setBoardHeight(el, dock, EMPTY_HEIGHT);
      } else if (known === 0) {
        setBoardHeight(el, dock, boardHeight(dock));
        arrangeRows(dock);
      } else if (total > known) {
        if (last > rows) setBoardHeight(el, dock, dock.height + newRowHeight(dock, last));
        arrangeRow(dock, last);
      }
      known = total;
      rows = last;
      sync();
    };

    let frame = requestAnimationFrame(() => {
      if (!restored) {
        setBoardHeight(el, dock, known ? boardHeight(dock) : EMPTY_HEIGHT);
        arrangeRows(dock);
      }
      sync();
    });
    const changed = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(settle);
    };
    const subs = [
      dock.onDidAddPanel(changed),
      dock.onDidRemovePanel(changed),
      dock.onDidLayoutChange(() => {
        sync();
        clearTimeout(timer);
        timer = setTimeout(() => saveBoard(workspaceId, dock), SAVE_DELAY_MS);
      }),
    ];
    onApi(dock);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      subs.forEach((sub) => sub.dispose());
      onApi(null);
    };
  }, [ready, workspaceId, onApi, onDims, onWidgets, onCount]);

  return (
    <div className={classes.boardWrap}>
      <div ref={boardRef} className={classes.board}>
        <DockviewReact
          theme={QUANTALOG_DOCK_THEME}
          components={COMPONENTS}
          tabComponents={TABS}
          defaultTabComponent={GaPanelTab}
          rightHeaderActionsComponent={GaPanelActions}
          watermarkComponent={GaBoardEmpty}
          singleTabMode="fullwidth"
          disableFloatingGroups
          onReady={onReady}
        />
      </div>
      {api && count > 0 && (
        <div
          className={classes.resizer}
          role="separator"
          aria-orientation="horizontal"
          aria-label="Drag to change the board height"
          title="Drag to change the board height"
          onPointerDown={startResize}
        >
          <span className={classes.resizerGrip} />
        </div>
      )}
    </div>
  );
}
