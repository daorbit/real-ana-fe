import { SAMPLE_TEAM } from "../config/sampleTeam";
import { MINUTE } from "../lib/time";
import type { MessageAuthor, SourceLink, Ticket, TicketMessage } from "../types";

type Speaker = "customer" | "assistant" | `agent:${string}` | `note:${string}` | `did:${string}`;

export interface SeedLine {
  from: Speaker;
  ago: number;
  text: string;
  sources?: SourceLink[];
  teamOnly?: boolean;
}

type SeedTicket = Pick<Ticket, "number" | "subject" | "status" | "priority" | "topic" | "requester"> &
  Partial<Pick<Ticket, "assigneeId" | "tags" | "summary" | "closeReason" | "unreadByCustomer" | "unreadByTeam">> & {
    rating?: { score: NonNullable<Ticket["rating"]>["score"]; comment: string };
    handedOffAgo?: number;
    lines: SeedLine[];
  };

function speaker(from: Speaker, customerName: string, assistantName: string): MessageAuthor {
  if (from === "customer") return { type: "customer", name: customerName };
  if (from === "assistant") return { type: "assistant", name: assistantName };
  const id = from.slice(from.indexOf(":") + 1);
  if (id === "customer") return { type: "customer", name: customerName };
  const member = SAMPLE_TEAM.find((person) => person.id === id);
  return { type: "agent", name: member?.name ?? "Support" };
}

function messageKind(from: Speaker): TicketMessage["kind"] {
  if (from.startsWith("note:")) return "note";
  return from.startsWith("did:") ? "event" : "reply";
}

export function buildSeed(assistantName: string, tickets: SeedTicket[]): Ticket[] {
  const now = Date.now();
  return tickets.map(({ lines, rating, handedOffAgo, ...ticket }) => {
    const messages = lines.map((line, index): TicketMessage => {
      const kind = messageKind(line.from);
      return {
        id: `seed-${ticket.number}-${index}`,
        kind,
        audience: kind === "note" || line.teamOnly ? "team" : "all",
        author: speaker(line.from, ticket.requester.name, assistantName),
        body: line.text,
        at: now - line.ago * MINUTE,
        sources: line.sources,
        confident: line.from === "assistant" ? Boolean(line.sources) : undefined,
      };
    });
    const last = messages[messages.length - 1].at;
    const closed = ticket.status === "closed";
    return {
      assigneeId: null,
      tags: [],
      summary: "",
      unreadByCustomer: false,
      unreadByTeam: false,
      ...ticket,
      id: `ticket-${ticket.number}`,
      messages,
      createdAt: messages[0].at,
      updatedAt: last,
      handedOffAt: handedOffAgo === undefined ? null : now - handedOffAgo * MINUTE,
      closedAt: closed ? last : null,
      closeReason: closed ? ticket.closeReason ?? "solved" : null,
      rating: rating ? { ...rating, at: last } : null,
    };
  });
}
