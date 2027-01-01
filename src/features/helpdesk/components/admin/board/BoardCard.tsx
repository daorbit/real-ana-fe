import { ActionIcon, Menu } from "@mantine/core";
import { Ellipsis } from "lucide-react";
import { Link } from "react-router-dom";
import { setStatus } from "../../../data/agentActions";
import { DESK_PATH } from "../../../lib/paths";
import { timeAgo } from "../../../lib/time";
import { STATUSES, STATUS_ORDER } from "../../../lib/ticketMeta";
import type { Ticket } from "../../../types";
import { UrgentTag } from "../../ticket/UrgentTag";
import { Face } from "../../ui/Face";
import classes from "./Board.module.css";

export const TICKET_DRAG = "application/x-support-ticket";

export function BoardCard({ ticket }: { ticket: Ticket }) {
  const moves = STATUS_ORDER.filter((status) => status !== "assistant" && status !== ticket.status);

  return (
    <article
      className={classes.card}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(TICKET_DRAG, ticket.id);
        event.dataTransfer.effectAllowed = "move";
      }}
    >
      <div className={classes.cardTop}>
        <Link to={`${DESK_PATH}/tickets/${ticket.id}`} className={classes.subject} draggable={false}>
          {ticket.subject}
        </Link>
        <Menu position="bottom-end" width={220}>
          <Menu.Target>
            <ActionIcon variant="subtle" color="gray" size={28} radius={8} className={classes.more} aria-label="Move ticket">
              <Ellipsis size={16} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>Move to</Menu.Label>
            {moves.map((status) => (
              <Menu.Item key={status} onClick={() => setStatus(ticket.id, status)}>
                {STATUSES[status].label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      </div>
      <div className={classes.cardFoot}>
        <Face src={ticket.requester.avatar} size={24} />
        <span className={classes.person}>{ticket.requester.name}</span>
        <UrgentTag priority={ticket.priority} />
        <time className={classes.time}>{timeAgo(ticket.updatedAt)}</time>
      </div>
    </article>
  );
}
