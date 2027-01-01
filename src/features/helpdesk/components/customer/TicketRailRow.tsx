import { Link } from "react-router-dom";
import { HELP_PATH } from "../../lib/paths";
import { timeAgo } from "../../lib/time";
import type { Ticket } from "../../types";
import { TicketStatus } from "../ticket/TicketStatus";
import classes from "./TicketRail.module.css";

interface Props {
  ticket: Ticket;
  active: boolean;
}

export function TicketRailRow({ ticket, active }: Props) {
  return (
    <Link
      to={`${HELP_PATH}/tickets/${ticket.id}`}
      className={classes.row}
      data-active={active || undefined}
      aria-current={active ? "page" : undefined}
    >
      <span className={classes.line}>
        <span className={classes.subject} data-unread={ticket.unreadByCustomer || undefined}>
          {ticket.subject}
        </span>
        {ticket.unreadByCustomer && <span className={classes.unread} role="img" aria-label="New reply" />}
      </span>
      <span className={classes.line}>
        <TicketStatus ticket={ticket} viewer="customer" />
        <time className={classes.time}>{timeAgo(ticket.updatedAt)}</time>
      </span>
    </Link>
  );
}
