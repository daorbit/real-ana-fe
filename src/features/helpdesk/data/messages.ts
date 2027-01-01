import { PRODUCT } from "../config/product";
import { CURRENT_AGENT } from "../config/team";
import { uid } from "../lib/uid";
import type { Attachment, MessageAuthor, Requester, Ticket, TicketMessage } from "../types";

export const ASSISTANT_AUTHOR: MessageAuthor = { type: "assistant", name: PRODUCT.assistantName };
export const AGENT_AUTHOR: MessageAuthor = { type: "agent", name: CURRENT_AGENT.name };

export function customerAuthor({ name }: Requester): MessageAuthor {
  return { type: "customer", name };
}

export function reply(
  author: MessageAuthor,
  body: string,
  extra: Partial<Pick<TicketMessage, "attachments" | "sources" | "confident" | "handOver">> = {}
): TicketMessage {
  return { id: uid(), kind: "reply", audience: "all", author, body: body.trim(), at: Date.now(), ...extra };
}

export function note(author: MessageAuthor, body: string, attachments: Attachment[]): TicketMessage {
  return { ...reply(author, body, { attachments }), kind: "note", audience: "team" };
}

export function event(author: MessageAuthor, body: string, audience: TicketMessage["audience"] = "all"): TicketMessage {
  return { ...reply(author, body), kind: "event", audience };
}

export function append(ticket: Ticket, message: TicketMessage, patch: Partial<Ticket> = {}): Ticket {
  return { ...ticket, ...patch, messages: [...ticket.messages, message], updatedAt: message.at };
}
