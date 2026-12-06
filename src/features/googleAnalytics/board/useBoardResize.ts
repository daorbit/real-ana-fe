import { useCallback, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { DockviewApi } from "dockview-react";
import { MIN_BOARD_HEIGHT } from "@/features/googleAnalytics/board/gaDock";
import { setBoardHeight } from "@/features/googleAnalytics/board/gaBoardSize";

export function useBoardResize(boardRef: RefObject<HTMLDivElement | null>, api: DockviewApi | null, onDone: () => void) {
  return useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const el = boardRef.current;
      if (!api || !el) return;
      event.preventDefault();
      const startY = event.clientY;
      const start = el.clientHeight;
      const move = (e: PointerEvent) => setBoardHeight(el, api, Math.max(MIN_BOARD_HEIGHT, start + e.clientY - startY));
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        document.body.removeAttribute("data-ga-resizing");
        onDone();
      };
      document.body.setAttribute("data-ga-resizing", "");
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [boardRef, api, onDone],
  );
}
