import { useCallback, useMemo, useReducer } from "react";
import { EMPTY_HISTORY, boardHistory, type GaBoardChange } from "@/features/googleAnalytics/board/gaBoardHistory";
import {
  insertWidget,
  isComplete,
  moveWidget,
  type GaBoardWidget,
} from "@/features/googleAnalytics/board/gaBoardWidgets";
import { defaultBoard } from "@/features/googleAnalytics/board/gaDefaultBoard";
import { useBoardAutosave } from "@/features/googleAnalytics/board/useBoardAutosave";
import type { GaBoardLayout } from "@/features/googleAnalytics/board/useGaBoardLayout";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

export type GaBoardEditor = {
  widgets: GaBoardWidget[];
  touched: boolean;
  canUndo: boolean;
  insert: (widget: GaBoardWidget, index?: number) => void;
  remove: (id: string) => void;
  move: (id: string, index: number) => void;
  patch: (id: string, spec: GaWidgetSpec, group?: string) => void;
  replace: (widgets: GaBoardWidget[]) => void;
  adopt: () => void;
  dropUnfinished: () => void;
  undo: () => void;
  forget: () => void;
};

function finishedOnly(widgets: GaBoardWidget[]): GaBoardWidget[] {
  const finished = widgets.filter((widget) => isComplete(widget.spec));
  return finished.length === widgets.length ? widgets : finished;
}

export function useGaBoardEditor(layout: GaBoardLayout): GaBoardEditor {
  const [history, dispatch] = useReducer(boardHistory, EMPTY_HISTORY);
  const base = useMemo(() => layout.saved ?? defaultBoard(), [layout.saved]);

  useBoardAutosave(history.edited, layout.save);

  const apply = useCallback(
    (change: GaBoardChange, options: { group?: string; silent?: boolean } = {}) =>
      dispatch({ type: "change", base, change, ...options }),
    [base],
  );

  const actions = useMemo(
    () => ({
      insert: (widget: GaBoardWidget, index?: number) => apply((list) => insertWidget(list, widget, index)),
      remove: (id: string) => apply((list) => list.filter((widget) => widget.id !== id)),
      move: (id: string, index: number) => apply((list) => moveWidget(list, id, index)),
      patch: (id: string, spec: GaWidgetSpec, group?: string) =>
        apply((list) => list.map((widget) => (widget.id === id ? { ...widget, spec } : widget)), {
          group: group && `${group}:${id}`,
        }),
      replace: (next: GaBoardWidget[]) => apply(() => next),
      adopt: () => apply((list) => [...list], { silent: true }),
      dropUnfinished: () => apply(finishedOnly, { silent: true }),
      undo: () => dispatch({ type: "undo" }),
      forget: () => dispatch({ type: "forget" }),
    }),
    [apply],
  );

  return {
    widgets: history.edited ?? base,
    touched: history.edited !== null,
    canUndo: history.past.length > 0,
    ...actions,
  };
}
