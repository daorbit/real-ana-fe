import { Button } from "@mantine/core";
import { LifeBuoy } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ActivityBellIcon } from "@/features/activity/ActivityBell";
import { DESK_PATH, HELP_PATH } from "../../lib/paths";
import { FullHeight } from "../FullHeight";
import classes from "./DeskLayout.module.css";

const TABS = [
  { to: DESK_PATH, label: "Inbox" },
  { to: `${DESK_PATH}/board`, label: "Board" },
];

export function DeskLayout() {
  const { pathname } = useLocation();
  const active = TABS.slice(1).find((tab) => pathname.startsWith(tab.to)) ?? TABS[0];
  const inTicket = pathname.startsWith(`${DESK_PATH}/tickets/`);

  return (
    <FullHeight>
      <header className={classes.bar} data-ticket={inTicket || undefined}>
        <h1 className={classes.title}>Support</h1>
        <nav className={classes.tabs} aria-label="Support views">
          {TABS.map((tab) => (
            <Link key={tab.to} to={tab.to} className={classes.tab} aria-current={tab === active ? "page" : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
        <Button
          component={Link}
          to={HELP_PATH}
          variant="default"
          size="sm"
          className={classes.customer}
          leftSection={<LifeBuoy size={16} />}
        >
          Customer view
        </Button>
        <ActivityBellIcon variant="default" size="md" />
      </header>
      <div className={classes.content}>
        <Outlet />
      </div>
    </FullHeight>
  );
}
