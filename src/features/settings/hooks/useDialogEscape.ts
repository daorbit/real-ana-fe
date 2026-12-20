import { useEffect, useRef, type RefObject } from "react";

const DROPDOWNS = '[role="listbox"], [role="menu"], .mantine-Popover-dropdown';
const DIALOGS = '[role="dialog"][aria-modal="true"]';

const visible = (el: Element) => el.getClientRects().length > 0;

function coveredByAnotherLayer(host: Element): boolean {
  return (
    [...document.querySelectorAll(DROPDOWNS)].some(visible) ||
    [...document.querySelectorAll(DIALOGS)].some((el) => el !== host && visible(el))
  );
}

export function useDialogEscape(contentRef: RefObject<HTMLElement | null>, onEscape: () => void) {
  const latest = useRef(onEscape);

  useEffect(() => {
    latest.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
      const host = contentRef.current?.closest('[role="dialog"]');
      if (!host || coveredByAnotherLayer(host)) return;
      latest.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [contentRef]);
}
