import type { DockviewApi } from "dockview-react";

export function blockStackingDrops(api: DockviewApi) {
  return api.onWillShowOverlay((event) => {
    if (event.kind === "edge") return;
    if (event.kind !== "content" || event.position === "center") event.preventDefault();
  });
}
