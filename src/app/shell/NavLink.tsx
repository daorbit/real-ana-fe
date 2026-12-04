import { Link, useNavigate } from "react-router-dom";
import { Text, Tooltip, UnstyledButton } from "@mantine/core";
import { ExternalLink, type Home } from "lucide-react";
import { prefetchRoute } from "@/app/routePrefetch";
import { isPlainLeftClick, transitionTo } from "@/app/viewTransition";
import { LinkLogo } from "./LinkLogo";
import { NavPurchasedGem } from "./NavPurchasedGem";
import type { NavItem, NavTone } from "./navItems";

/**
 * One row of the rail.
 *
 * Collapsed it is an icon in a square target, and the label it loses moves
 * into a tooltip — a tooltip repeating text already on screen would be noise,
 * so it exists only in the state where the text does not.
 */
export function NavLink({
  to,
  label,
  icon: Icon,
  logo,
  image,
  tone,
  quiet,
  active,
  collapsed,
  app,
}: {
  to: string;
  label: string;
  icon: typeof Home;
  logo?: { url: string; logoUrl?: string };
  image?: string;
  tone?: NavTone;
  quiet?: boolean;
  active: boolean;
  collapsed?: boolean;
  app?: NavItem["app"];
}) {
  const navigate = useNavigate();
  const iconSize = collapsed || image ? 18 : 16;

  const link = (
    <UnstyledButton
      component={Link}
      to={to}
      className="nav-link"
      data-active={active}
      data-quiet={quiet || undefined}
      data-collapsed={collapsed || undefined}
      aria-current={active ? "page" : undefined}
      // Named explicitly: collapsed, the visible label is gone and the icon
      // alone is not a name anyone can read out.
      aria-label={collapsed ? label : undefined}
      // One choke point for every sidebar click — traces navigation across
      // the whole rail without wiring each destination page separately.
      onClick={(e: React.MouseEvent) => {
        if (!isPlainLeftClick(e)) return;
        e.preventDefault();
        transitionTo(navigate, to);
      }}
      // Start fetching the target's lazy chunk the moment the pointer or
      // keyboard lands on the row, so it is ready by the time it is clicked.
      onMouseEnter={() => void prefetchRoute(to)}
      onFocus={() => void prefetchRoute(to)}
    >
      <span className="nav-link-icon">
        {logo ? (
          <LinkLogo url={logo.url} logoUrl={logo.logoUrl} label={label} size={iconSize} />
        ) : image ? (
          <img src={image} width={iconSize} height={iconSize} alt="" className="nav-app-logo" />
        ) : (
          <Icon size={iconSize} className="nav-tone-icon" data-tone={tone} />
        )}
      </span>
      {!collapsed && (
        <Text fz={13} fw={500} lh={1.4} truncate>
          {label}
        </Text>
      )}
      {!collapsed && app && <NavPurchasedGem item={{ app }} size={12} />}
    </UnstyledButton>
  );

  return collapsed ? (
    <Tooltip label={label} position="right" withArrow openDelay={200}>
      {link}
    </Tooltip>
  ) : (
    link
  );
}

export function ExternalNavLink({
  href,
  label,
  logoUrl,
  collapsed,
}: {
  href: string;
  label: string;
  logoUrl?: string;
  collapsed?: boolean;
}) {
  const link = (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="nav-link"
      data-collapsed={collapsed || undefined}
      aria-label={collapsed ? `${label} (opens in a new tab)` : undefined}
    >
      <span className="nav-link-icon">
        <LinkLogo url={href} logoUrl={logoUrl} label={label} size={collapsed ? 18 : 15} />
      </span>
      {!collapsed && (
        <>
          <Text fz={13} fw={500} lh={1.4} truncate>
            {label}
          </Text>
          <ExternalLink size={12} className="nav-link-meta" />
        </>
      )}
    </a>
  );

  return collapsed ? (
    <Tooltip label={label} position="right" withArrow openDelay={200}>
      {link}
    </Tooltip>
  ) : (
    link
  );
}

/**
 * A rail row that is a button rather than a destination — search, the
 * workspace switch, leaving an impersonated session.
 *
 * Same shape as `NavLink` deliberately: collapsed they sit in the same column
 * as the links, and a row that looked different there would read as a control
 * that had escaped from somewhere else.
 */
export function NavAction({
  label,
  tooltip,
  icon: Icon,
  collapsed,
  color,
  onClick,
  disabled,
  mb,
}: {
  label: string;
  /** What the tooltip says, when it should say more than the label. */
  tooltip?: string;
  icon: typeof Home;
  collapsed?: boolean;
  color?: string;
  onClick?: () => void;
  disabled?: boolean;
  mb?: number;
}) {
  const button = (
    <UnstyledButton
      className="nav-link"
      data-collapsed={collapsed || undefined}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      c={color ?? "var(--text-2)"}
      mb={mb}
    >
      <Icon size={18} />
    </UnstyledButton>
  );

  return (
    <Tooltip label={tooltip ?? label} position="right" withArrow openDelay={200}>
      {button}
    </Tooltip>
  );
}
