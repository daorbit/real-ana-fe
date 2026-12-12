import type { WorkspaceAppId } from "@/shared/types";
import { appLogoUrl } from "@/shared/lib/appLogo";
import type { NavItem } from "./navItems";

const APP_IMAGE_FILE: Partial<Record<WorkspaceAppId, string>> = {
  invoicing: "quantalog-invoicing.png",
  growthRadar: "quantalog-growth-radar.svg",
};

export function navImage(item: Pick<NavItem, "app" | "brandLogo">): string | undefined {
  if (item.brandLogo) return item.brandLogo;
  const app = Array.isArray(item.app) ? item.app[0] : item.app;
  if (app) return appLogoUrl(APP_IMAGE_FILE[app] ?? `quantalog-${app}.svg`);
  return undefined;
}

export function NavItemIcon({ item, size }: { item: Pick<NavItem, "app" | "brandLogo" | "icon" | "tone">; size: number }) {
  const image = navImage(item);
  if (image) return <img src={image} width={size} height={size} alt="" className="nav-app-logo" />;
  const Icon = item.icon;
  return <Icon size={size} className="nav-tone-icon" data-tone={item.tone} />;
}
