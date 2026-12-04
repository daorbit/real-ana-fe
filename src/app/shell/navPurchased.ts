import { appPurchased } from "@/features/integrations/lib/paidApps";
import type { WorkspaceApps } from "@/shared/types";
import type { NavItem } from "./navItems";

export function navPurchased(item: Pick<NavItem, "app">, apps: WorkspaceApps | undefined): boolean {
  return typeof item.app === "string" && appPurchased(apps, item.app);
}
