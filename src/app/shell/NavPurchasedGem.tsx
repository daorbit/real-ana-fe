import { Tooltip } from "@mantine/core";
import { Gem } from "lucide-react";
import { useWorkspace } from "@/features/workspace/context";
import { navPurchased } from "./navPurchased";
import type { NavItem } from "./navItems";

export function NavPurchasedGem({ item, size = 13 }: { item: Pick<NavItem, "app">; size?: number }) {
  const apps = useWorkspace().active?.apps;
  if (!navPurchased(item, apps)) return null;
  return (
    <Tooltip label="Purchased for this workspace" withArrow openDelay={300}>
      <span className="nav-link-gem" aria-label="Purchased">
        <Gem size={size} />
      </span>
    </Tooltip>
  );
}
