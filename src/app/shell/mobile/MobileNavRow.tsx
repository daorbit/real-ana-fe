import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { prefetchRoute } from "@/app/routePrefetch";
import { NavPurchasedGem } from "../NavPurchasedGem";
import type { NavItem } from "../navItems";
import classes from "./MobileMoreSheet.module.css";

export function isActivePath(pathname: string, to: string): boolean {
  const path = to.split("?")[0];
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function MobileNavRow({
  to,
  label,
  icon,
  active,
  child,
  app,
}: {
  to: string;
  label: string;
  icon: ReactNode;
  active: boolean;
  child?: boolean;
  app?: NavItem["app"];
}) {
  return (
    <Link
      to={to}
      className={classes.row}
      data-active={active || undefined}
      data-child={child || undefined}
      aria-current={active ? "page" : undefined}
      onTouchStart={() => void prefetchRoute(to)}
      onFocus={() => void prefetchRoute(to)}
    >
      <span className={classes.icon}>{icon}</span>
      <span className={classes.label}>{label}</span>
      {app && <NavPurchasedGem item={{ app }} size={14} />}
      <ChevronRight size={16} className={classes.chevron} />
    </Link>
  );
}
