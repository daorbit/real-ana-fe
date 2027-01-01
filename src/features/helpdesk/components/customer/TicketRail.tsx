import { Button } from "@mantine/core";
import { Inbox, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useSupportDeskAccess } from "../../hooks/useSupportDeskAccess";
import { DESK_PATH, HELP_PATH } from "../../lib/paths";
import type { Ticket } from "../../types";
import { TicketRailRow } from "./TicketRailRow";
import classes from "./TicketRail.module.css";

interface Props {
  tickets: Ticket[];
  activeId: string | undefined;
}

export function TicketRail({ tickets, activeId }: Props) {
  const team = useSupportDeskAccess();
  const groups = [
    { title: "Open", items: tickets.filter((ticket) => ticket.status !== "closed") },
    { title: "Solved", items: tickets.filter((ticket) => ticket.status === "closed") },
  ].filter((group) => group.items.length);

  return (
    <aside className={classes.rail} aria-label="Your tickets">
      <div className={classes.head}>
        <h2 className={classes.title}>Your tickets</h2>
        <Button component={Link} to={HELP_PATH} variant="default" size="xs" leftSection={<Plus size={15} />}>
          New
        </Button>
      </div>
      <nav className={classes.list}>
        {groups.map((group) => (
          <section key={group.title} className={classes.group}>
            <h3 className={classes.groupTitle}>{group.title}</h3>
            {group.items.map((ticket) => (
              <TicketRailRow key={ticket.id} ticket={ticket} active={ticket.id === activeId} />
            ))}
          </section>
        ))}
        {!groups.length && <p className={classes.empty}>Your conversations with us show up here.</p>}
      </nav>
      {team && (
        <Link to={DESK_PATH} className={classes.team}>
          <Inbox size={16} aria-hidden />
          Team inbox
        </Link>
      )}
    </aside>
  );
}
