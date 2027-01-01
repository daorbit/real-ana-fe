import { useState, type DragEvent } from "react";
import { setStatus } from "../../../data/agentActions";
import { STATUSES } from "../../../lib/ticketMeta";
import type { Ticket, TicketStatus } from "../../../types";
import { StatusDot } from "../../ui/StatusPill";
import { BoardCard, TICKET_DRAG } from "./BoardCard";
import classes from "./Board.module.css";

interface Props {
  status: TicketStatus;
  total: number;
  tickets: Ticket[];
}

export function BoardColumn({ status, total, tickets }: Props) {
  const [over, setOver] = useState(false);
  const meta = STATUSES[status];
  const accepts = status !== "assistant";

  const onDragOver = (event: DragEvent) => {
    if (!accepts || !event.dataTransfer.types.includes(TICKET_DRAG)) return;
    event.preventDefault();
    setOver(true);
  };

  const onDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
  };

  const onDrop = (event: DragEvent) => {
    setOver(false);
    const id = event.dataTransfer.getData(TICKET_DRAG);
    if (!id || tickets.some((ticket) => ticket.id === id)) return;
    event.preventDefault();
    setStatus(id, status);
  };

  return (
    <section
      className={classes.column}
      data-over={over || undefined}
      aria-label={meta.label}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <header className={classes.head}>
        <StatusDot tone={meta.tone} />
        <h2 className={classes.title}>{meta.label}</h2>
        <span className={classes.count}>{total}</span>
      </header>
      <div className={classes.cards}>
        {tickets.map((ticket) => (
          <BoardCard key={ticket.id} ticket={ticket} />
        ))}
        {!tickets.length && <p className={classes.empty}>No tickets</p>}
      </div>
    </section>
  );
}
