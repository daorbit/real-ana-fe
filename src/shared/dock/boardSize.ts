import type { DockviewApi } from "dockview-react";

export function setBoardHeight(el: HTMLElement | null, api: DockviewApi, height: number) {
  if (!el) return;
  el.style.setProperty("--dock-board-height", `${Math.round(height)}px`);
  api.layout(el.clientWidth || api.width, Math.round(height));
}
