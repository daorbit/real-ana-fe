import { useMemo } from "react";
import { useWorkspaceApps, type EnabledApps } from "@/features/workspace/useWorkspaceApps";
import { NAV_GROUPS, type NavGroup, type NavItem } from "./navItems";
import { useNavPrefs } from "./navPrefs";
import { applyNavPrefs } from "./applyNavPrefs";
import { useWorkspace } from "@/features/workspace/context";
import { orderForUseCases } from "@/features/useCases/lib/navOrder";
import type { UseCaseId } from "@/shared/types";

function itemVisible(item: NavItem, apps: EnabledApps): boolean {
  if (item.hiddenWhen && apps[item.hiddenWhen]) return false;
  if (!item.app || item.showWhenOff) return true;
  return Array.isArray(item.app) ? item.app.some((id) => apps[id]) : apps[item.app];
}

function hideDisabledApps(groups: NavGroup[], apps: EnabledApps): NavGroup[] {
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => itemVisible(item, apps)) }))
    .filter((group) => group.items.length > 0);
}

const NO_USE_CASES: UseCaseId[] = [];

export function useNavGroups(): NavGroup[] {
  const navPrefs = useNavPrefs();
  const apps = useWorkspaceApps();
  const useCases = useWorkspace().active?.setup?.useCases ?? NO_USE_CASES;
  return useMemo(
    () =>
      orderForUseCases(
        hideDisabledApps(applyNavPrefs(NAV_GROUPS, apps.links ? navPrefs : { ...navPrefs, links: [] }), apps),
        useCases,
      ),
    [navPrefs, apps, useCases],
  );
}
