import { useContext, useEffect, useState } from "react";
import { RailAutoCollapseContext } from "@/app/shell/ShellContext";
import { notify } from "@/shared/lib/notify";
import { GA_BOARD_LIMIT, toWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import { CUSTOM_WIDGET_ID, GA_CATALOG_BY_ID, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { specFromCatalog } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaBoardEditor } from "@/features/googleAnalytics/board/useGaBoardEditor";

export type GaEditPanel = { kind: "library" } | { kind: "widget"; id: string };

const LIBRARY: GaEditPanel = { kind: "library" };

export type GaEditing = ReturnType<typeof useGaEditing>;

export function useGaEditing(editor: GaBoardEditor, { compact, firstVisit }: { compact: boolean; firstVisit: boolean }) {
  const setRailCollapsed = useContext(RailAutoCollapseContext);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<GaEditPanel | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);

  const shown = panel?.kind === "widget" && !editor.widgets.some((widget) => widget.id === panel.id) ? null : panel;
  const resting = compact ? null : LIBRARY;

  useEffect(() => {
    if (!open || compact) return;
    setRailCollapsed(true);
    return () => setRailCollapsed(false);
  }, [open, compact, setRailCollapsed]);

  const start = (next: GaEditPanel | null) => {
    if (!open) {
      if (firstVisit) editor.adopt();
      editor.forget();
      setOpen(true);
    }
    setPanel(next);
  };

  const hasRoom = () => {
    if (editor.widgets.length < GA_BOARD_LIMIT) return true;
    notify.info(`A board holds up to ${GA_BOARD_LIMIT} widgets. Remove one to add another.`);
    return false;
  };

  const insert = (item: GaCatalogItem, index?: number) => {
    if (!hasRoom()) return null;
    const widget = toWidget(specFromCatalog(item));
    editor.insert(widget, index);
    setFreshId(widget.id);
    return widget;
  };

  return {
    open,
    panel: shown ?? resting,
    freshId,
    selectedId: shown?.kind === "widget" ? shown.id : null,
    edit: () => start(resting),
    addWidgets: () => start(LIBRARY),
    openWidget: (id: string) => {
      if (shown?.kind === "widget" && shown.id === id) return;
      start({ kind: "widget", id });
      editor.dropUnfinished();
      setFreshId(null);
    },
    closePanel: () => {
      editor.dropUnfinished();
      setPanel(resting);
    },
    insert,
    buildOwn: () => {
      const widget = insert(GA_CATALOG_BY_ID[CUSTOM_WIDGET_ID]);
      if (widget) setPanel({ kind: "widget", id: widget.id });
    },
    done: () => {
      editor.dropUnfinished();
      editor.forget();
      setOpen(false);
      setPanel(null);
      setFreshId(null);
    },
  };
}
