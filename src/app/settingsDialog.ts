import { useSyncExternalStore } from "react";
import {
  isSettingsPath,
  settingsSectionFromPath,
  settingsTarget,
  type SettingsSectionId,
} from "@/features/auth/components/settings/settingsSections";

let current: SettingsSectionId | null = null;
const listeners = new Set<() => void>();

function set(next: SettingsSectionId | null) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

export const openSettings = (id: SettingsSectionId) => set(id);
export const closeSettings = () => set(null);

export function openSettingsPath(to: string): boolean {
  const { pathname, search } = new URL(to, window.location.origin);
  if (!isSettingsPath(pathname)) return false;
  const section = settingsSectionFromPath(settingsTarget(pathname, search).split("?")[0]);
  if (!section) return false;
  set(section.id);
  return true;
}

export function subscribeSettings(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useOpenSettingsSection = () => useSyncExternalStore(subscribeSettings, () => current);
