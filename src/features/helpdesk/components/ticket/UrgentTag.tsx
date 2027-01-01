import type { TicketPriority } from "../../types";
import { PRIORITIES } from "../../lib/ticketMeta";
import classes from "./UrgentTag.module.css";

export function UrgentTag({ priority }: { priority: TicketPriority }) {
  if (priority !== "urgent") return null;
  return <span className={classes.tag}>{PRIORITIES.urgent.label}</span>;
}
