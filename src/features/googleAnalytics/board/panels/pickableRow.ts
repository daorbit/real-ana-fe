import type { KeyboardEvent } from "react";

export function pickableRow(key: string, label: string, onPick?: (key: string) => void) {
  if (!onPick) return {};
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": `Filter the page to ${label}`,
    "data-pickable": true,
    onClick: () => onPick(key),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      onPick(key);
    },
  };
}
