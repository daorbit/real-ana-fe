import { Link } from "react-router-dom";
import { useTickets } from "../../../hooks/useTickets";
import { DESK_PATH } from "../../../lib/paths";
import type { Ticket } from "../../../types";
import { TicketStatus } from "../../ticket/TicketStatus";
import classes from "./Details.module.css";

const SHOWN = 4;

interface Props {
  ticket: Ticket;
  onOpenTicket?: () => void;
}

export function PastTickets({ ticket, onOpenTicket }: Props) {
  const others = useTickets()
    .filter((item) => item.requester.id === ticket.requester.id && item.id !== ticket.id)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <section className={classes.section}>
      <h3 className={classes.heading}>
        Past tickets <span className={classes.headingCount}>{others.length}</span>
      </h3>
      {others.length ? (
        <div className={classes.past}>
          {others.slice(0, SHOWN).map((item) => (
            <Link key={item.id} to={`${DESK_PATH}/tickets/${item.id}`} className={classes.pastRow} onClick={onOpenTicket}>
              <span className={classes.pastSubject}>{item.subject}</span>
              <TicketStatus ticket={item} viewer="team" />
            </Link>
          ))}
        </div>
      ) : (
        <p className={classes.none}>This is their first ticket.</p>
      )}
    </section>
  );
}
