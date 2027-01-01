import { useMemo } from "react";
import { BoardColumn } from "../../components/admin/board/BoardColumn";
import classes from "../../components/admin/board/Board.module.css";
import { useTickets } from "../../hooks/useTickets";
import { byUrgency } from "../../lib/inboxViews";
import { STATUS_ORDER } from "../../lib/ticketMeta";
import type { Ticket } from "../../types";

const CLOSED_SHOWN = 20;

const byNewest = (a: Ticket, b: Ticket) => b.updatedAt - a.updatedAt;

export function BoardPage() {
  const tickets = useTickets();
  const columns = useMemo(
    () =>
      STATUS_ORDER.map((status) => {
        const all = tickets.filter((ticket) => ticket.status === status);
        const closed = status === "closed";
        const sorted = all.sort(closed ? byNewest : byUrgency);
        return { status, total: all.length, tickets: closed ? sorted.slice(0, CLOSED_SHOWN) : sorted };
      }),
    [tickets]
  );

  return (
    <div className={classes.board}>
      {columns.map((column) => (
        <BoardColumn key={column.status} {...column} />
      ))}
    </div>
  );
}
