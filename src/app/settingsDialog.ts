import { useSyncExternalStore } from "react";
import {
  isSettingsPath,
  settingsSectionFromPath,
  settingsTarget,
  type SettingsSectionId,
} from "@/features/auth/components/settings/settingsSections";

type LeaveGuard = (proceed: () => void) => void;

let current: SettingsSectionId | null = null;
let guard: LeaveGuard | null = null;
const listeners = new Set<() => void>();

function set(next: SettingsSectionId | null) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function afterGuard(proceed: () => void) {
  if (current && guard) guard(proceed);
  else proceed();
}

export function guardSettings(next: LeaveGuard) {
  guard = next;
  return () => {
    if (guard === next) guard = null;
  };
}

export function openSettings(id: SettingsSectionId) {
  if (id !== current) afterGuard(() => set(id));
}

export const closeSettings = () => set(null);

export function leaveSettings(proceed?: () => void) {
  afterGuard(() => {
    closeSettings();
    proceed?.();
  });
}

export function openSettingsPath(to: string): boolean {
  const { pathname, search } = new URL(to, window.location.origin);
  if (!isSettingsPath(pathname)) return false;
  const section = settingsSectionFromPath(settingsTarget(pathname, search).split("?")[0]);
  if (!section) return false;
  openSettings(section.id);
  return true;
}

export function subscribeSettings(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useOpenSettingsSection = () => useSyncExternalStore(subscribeSettings, () => current);
