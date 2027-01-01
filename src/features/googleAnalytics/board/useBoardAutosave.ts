import { useCallback, useEffect, useRef } from "react";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";

const SAVE_DELAY_MS = 900;

export function useBoardAutosave(edited: GaBoardWidget[] | null, save: (widgets: GaBoardWidget[]) => void) {
  const pending = useRef<GaBoardWidget[] | null>(null);
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const flush = useCallback(() => {
    const widgets = pending.current;
    pending.current = null;
    if (widgets) saveRef.current(widgets);
  }, []);

  useEffect(() => {
    if (!edited) return;
    pending.current = edited;
    const timer = setTimeout(flush, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [edited, flush]);

  useEffect(() => flush, [flush]);
}
