import { topicLabel } from "../config/product";
import { CURRENT_AGENT, teamMember } from "../config/team";
import { CLOSE_REASONS, PRIORITIES } from "../lib/ticketMeta";
import type { Attachment, CloseReason, Ticket, TicketPriority, TicketStatus } from "../types";
import { summarise } from "./assistant";
import { AGENT_AUTHOR, append, event, note, reply } from "./messages";
import { updateTicket } from "./ticketStore";

const takeOver = (ticket: Ticket): Partial<Ticket> => ({
  assigneeId: ticket.assigneeId ?? CURRENT_AGENT.id,
  handedOffAt: ticket.handedOffAt ?? Date.now(),
  summary: ticket.summary || summarise(ticket),
});

const REOPENED: Partial<Ticket> = { closedAt: null, closeReason: null, rating: null };

export function sendAgentReply(id: string, body: string, attachments: Attachment[], next: TicketStatus) {
  updateTicket(id, (ticket) =>
    append(ticket, reply(AGENT_AUTHOR, body, { attachments }), {
      ...takeOver(ticket),
      status: next,
      unreadByCustomer: true,
      unreadByTeam: false,
    })
  );
  if (next === "closed") closeTicket(id, "solved");
}

export function addNote(id: string, body: string, attachments: Attachment[]) {
  updateTicket(id, (ticket) => append(ticket, note(AGENT_AUTHOR, body, attachments)));
}

export function closeTicket(id: string, reason: CloseReason) {
  updateTicket(id, (ticket) =>
    append(ticket, event(AGENT_AUTHOR, CLOSE_REASONS[reason].event), {
      ...takeOver(ticket),
      status: "closed",
      closedAt: Date.now(),
      closeReason: reason,
      unreadByCustomer: true,
      unreadByTeam: false,
    })
  );
}

const STATUS_EVENTS: Record<Exclude<TicketStatus, "assistant" | "closed">, string> = {
  open: "moved this back to the queue",
  progress: "started working on this",
  waiting: "is waiting for a reply",
};

export function setStatus(id: string, status: TicketStatus) {
  if (status === "assistant") return;
  if (status === "closed") {
    closeTicket(id, "solved");
    return;
  }
  updateTicket(id, (ticket) => {
    if (ticket.status === status) return ticket;
    const reopening = ticket.status === "closed";
    const text = reopening ? "reopened this ticket" : STATUS_EVENTS[status];
    const audience = reopening || status === "progress" ? "all" : "team";
    return append(ticket, event(AGENT_AUTHOR, text, audience), {
      ...takeOver(ticket),
      ...(reopening ? REOPENED : {}),
      status,
    });
  });
}

export function setPriority(id: string, priority: TicketPriority) {
  updateTicket(id, (ticket) =>
    ticket.priority === priority
      ? ticket
      : append(ticket, event(AGENT_AUTHOR, `set priority to ${PRIORITIES[priority].label}`, "team"), { priority })
  );
}

export function setTopic(id: string, topic: string) {
  updateTicket(id, (ticket) =>
    ticket.topic === topic
      ? ticket
      : append(ticket, event(AGENT_AUTHOR, `changed the topic to ${topicLabel(topic)}`, "team"), { topic })
  );
}

export function setAssignee(id: string, assigneeId: string | null) {
  const member = teamMember(assigneeId);
  const text = member ? `assigned this to ${member.name}` : "removed the assignee";
  updateTicket(id, (ticket) =>
    ticket.assigneeId === assigneeId ? ticket : append(ticket, event(AGENT_AUTHOR, text, "team"), { assigneeId })
  );
}

export function setTags(id: string, tags: string[]) {
  updateTicket(id, (ticket) => ({ ...ticket, tags }));
}

export function readByTeam(id: string) {
  updateTicket(id, (ticket) => ({ ...ticket, unreadByTeam: false }));
}
