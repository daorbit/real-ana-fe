import { useEffect, useState } from "react";
import type { IDockviewPanel } from "dockview-react";
import { panelSpec } from "@/features/googleAnalytics/board/gaDock";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

export function usePanelSpec(panel: IDockviewPanel | undefined) {
  const [spec, setSpec] = useState<GaWidgetSpec | null>(() => panelSpec(panel));

  useEffect(() => {
    setSpec(panelSpec(panel));
    if (!panel) return;
    const sub = panel.api.onDidParametersChange(() => setSpec(panelSpec(panel)));
    return () => sub.dispose();
  }, [panel]);

  const update = (next: GaWidgetSpec) => {
    if (!panel) return;
    panel.api.updateParameters({ spec: next });
    if (next.name !== spec?.name) panel.api.setTitle(next.name);
  };

  return { spec, update };
}
