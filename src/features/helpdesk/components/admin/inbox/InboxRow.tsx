import { Link, useLocation } from "react-router-dom";
import { DESK_PATH } from "../../../lib/paths";
import { timeAgo } from "../../../lib/time";
import type { Ticket } from "../../../types";
import { TicketStatus } from "../../ticket/TicketStatus";
import { UrgentTag } from "../../ticket/UrgentTag";
import { Face } from "../../ui/Face";
import classes from "./InboxRow.module.css";

interface Props {
  ticket: Ticket;
  active: boolean;
}

export function InboxRow({ ticket, active }: Props) {
  const { search } = useLocation();

  return (
    <Link
      to={`${DESK_PATH}/tickets/${ticket.id}${search}`}
      className={classes.row}
      data-active={active || undefined}
      aria-current={active ? "page" : undefined}
    >
      <Face src={ticket.requester.avatar} size={38} />
      <span className={classes.main}>
        <span className={classes.line}>
          <span className={classes.name}>{ticket.requester.name}</span>
          {ticket.unreadByTeam && <span className={classes.unread} role="img" aria-label="Unread" />}
          <time className={classes.time}>{timeAgo(ticket.updatedAt)}</time>
        </span>
        <span className={classes.subject} data-unread={ticket.unreadByTeam || undefined}>
          {ticket.subject}
        </span>
        <span className={classes.line}>
          <TicketStatus ticket={ticket} viewer="team" />
          <UrgentTag priority={ticket.priority} />
        </span>
      </span>
    </Link>
  );
}
