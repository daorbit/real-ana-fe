import { Link, useLocation } from "react-router-dom";
import { Tooltip, UnstyledButton } from "@mantine/core";
import { LifeBuoy } from "lucide-react";
import { prefetchRoute } from "@/app/routePrefetch";
import { useHelpdeskAccess } from "@/features/helpdesk/hooks/useHelpdeskAccess";
import { HELP_PATH } from "@/features/helpdesk/lib/paths";
import classes from "./Rail.module.css";

const LABEL = "Help & support";
const warmUp = () => void prefetchRoute(HELP_PATH);

export function HelpButton({ collapsed = false }: { collapsed?: boolean }) {
  const allowed = useHelpdeskAccess();
  const { pathname } = useLocation();
  if (!allowed) return null;
  const active = pathname === HELP_PATH || pathname.startsWith(`${HELP_PATH}/`);
  return (
    <Tooltip label={LABEL} position={collapsed ? "right" : "bottom"} withArrow openDelay={200}>
      <UnstyledButton
        component={Link}
        to={HELP_PATH}
        className={`${classes.orbitButton} ${classes.help}`}
        data-collapsed={collapsed || undefined}
        data-active={active || undefined}
        aria-label={LABEL}
        aria-current={active ? "page" : undefined}
        onMouseEnter={warmUp}
        onFocus={warmUp}
      >
        <LifeBuoy size={collapsed ? 20 : 16} strokeWidth={1.8} />
      </UnstyledButton>
    </Tooltip>
  );
}
