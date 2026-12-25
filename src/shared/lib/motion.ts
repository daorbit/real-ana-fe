import { readThemePrefs } from "@/shared/lib/theme";

export function motionOff(): boolean {
  const osReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  return osReduced || !readThemePrefs().motion;
}
