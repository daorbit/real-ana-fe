import { Link, useLocation, useNavigate } from "react-router-dom";
import { Tooltip, UnstyledButton } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import { isPlainLeftClick, supportsViewTransitions, transitionTo } from "@/app/viewTransition";
import classes from "./Rail.module.css";

export function OrbitButton({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const label = t("nav.orbit", "Orbit AI");
  const active = pathname.startsWith("/app/orbit");

  const go = (e: React.MouseEvent) => {
    if (!isPlainLeftClick(e) || active || !supportsViewTransitions()) return;
    e.preventDefault();
    transitionTo(navigate, "/app/orbit", "orbit");
  };

  return (
    <Tooltip
      label={collapsed ? label : `${label} · ${t("nav.orbitHint", "Ask anything about your analytics")}`}
      position={collapsed ? "right" : "bottom"}
      withArrow
      openDelay={200}
    >
      <UnstyledButton
        component={Link}
        to="/app/orbit"
        onClick={go}
        className={active ? classes.orbitButton : `rail-orbit-mini ${classes.orbitButton}`}
        data-collapsed={collapsed || undefined}
        data-active={active || undefined}
        aria-label={label}
        aria-current={active ? "page" : undefined}
      >
        <OrbitMark size={collapsed ? 22 : 18} />
      </UnstyledButton>
    </Tooltip>
  );
}
