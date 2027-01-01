import { StatusPill } from "../ui/StatusPill";
import { customerStatus } from "../../lib/customerStatus";
import { STATUSES } from "../../lib/ticketMeta";
import type { Ticket } from "../../types";

interface Props {
  ticket: Ticket;
  viewer: "customer" | "team";
}

export function TicketStatus({ ticket, viewer }: Props) {
  const { label, tone } = viewer === "customer" ? customerStatus(ticket) : STATUSES[ticket.status];
  return <StatusPill tone={tone} label={label} />;
}
