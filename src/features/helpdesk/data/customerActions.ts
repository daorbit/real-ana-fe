import { subjectFrom } from "../lib/text";
import { uid } from "../lib/uid";
import type { Attachment, RatingScore, Requester, Ticket } from "../types";
import { answerQuestion, lastCustomerMessage, summarise } from "./assistant";
import { ASSISTANT_AUTHOR, append, customerAuthor, event, reply } from "./messages";
import { insertTicket, nextTicketNumber, updateTicket } from "./ticketStore";

function blankTicket(requester: Requester, subject: string, patch: Partial<Ticket>): Ticket {
  const now = Date.now();
  return {
    id: uid(),
    number: nextTicketNumber(),
    subject,
    status: "assistant",
    priority: "normal",
    topic: "other",
    requester,
    assigneeId: null,
    tags: [],
    messages: [],
    summary: "",
    createdAt: now,
    updatedAt: now,
    handedOffAt: null,
    closedAt: null,
    closeReason: null,
    rating: null,
    unreadByCustomer: false,
    unreadByTeam: false,
    ...patch,
  };
}

export function startChat(requester: Requester, body: string, attachments: Attachment[]): string {
  const ticket = blankTicket(requester, subjectFrom(body) || attachments[0]?.name || "New question", {
    messages: [reply(customerAuthor(requester), body, { attachments })],
  });
  insertTicket(ticket);
  return ticket.id;
}

export function sendCustomerMessage(id: string, body: string, attachments: Attachment[]) {
  updateTicket(id, (ticket) =>
    append(ticket, reply(customerAuthor(ticket.requester), body, { attachments }), {
      status: ticket.status === "waiting" ? "open" : ticket.status,
      unreadByTeam: ticket.status !== "assistant",
    })
  );
}

export function needsAssistant(ticket: Ticket): boolean {
  const last = ticket.messages[ticket.messages.length - 1];
  return ticket.status === "assistant" && last?.kind === "reply" && last.author.type === "customer";
}

export function answerAsAssistant(id: string) {
  updateTicket(id, (ticket) => {
    if (!needsAssistant(ticket)) return ticket;
    const { body, topic, ...answer } = answerQuestion(lastCustomerMessage(ticket));
    const next = append(ticket, reply(ASSISTANT_AUTHOR, body, answer), {
      topic: ticket.topic === "other" && topic ? topic : ticket.topic,
    });
    if (!answer.handOver) return next;
    const handed = { ...next, status: "open" as const, handedOffAt: Date.now(), unreadByTeam: true };
    return { ...handed, summary: summarise(handed) };
  });
}

export function markSolved(id: string) {
  updateTicket(id, (ticket) =>
    append(ticket, event(customerAuthor(ticket.requester), "marked this as solved"), {
      status: "closed",
      closedAt: Date.now(),
      closeReason: "solved",
      unreadByTeam: false,
      unreadByCustomer: false,
    })
  );
}

export function reopenAsCustomer(id: string) {
  updateTicket(id, (ticket) =>
    append(ticket, event(customerAuthor(ticket.requester), "reopened this ticket"), {
      status: "open",
      closedAt: null,
      closeReason: null,
      rating: null,
      handedOffAt: ticket.handedOffAt ?? Date.now(),
      summary: ticket.summary || summarise(ticket),
      unreadByTeam: true,
    })
  );
}

export function rateTicket(id: string, score: RatingScore, comment: string) {
  updateTicket(id, (ticket) => ({ ...ticket, rating: { score, comment: comment.trim(), at: Date.now() } }));
}

export function readByCustomer(id: string) {
  updateTicket(id, (ticket) => ({ ...ticket, unreadByCustomer: false }));
}
