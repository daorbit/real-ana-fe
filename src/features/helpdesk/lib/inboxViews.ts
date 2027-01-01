import { PRODUCT, topicLabel } from "../config/product";
import { CURRENT_AGENT } from "../config/team";
import type { Ticket } from "../types";
import { PRIORITIES } from "./ticketMeta";

export type InboxViewId = "active" | "reply" | "mine" | "waiting" | "assistant" | "closed";

interface InboxView {
  id: InboxViewId;
  label: string;
  matches: (ticket: Ticket) => boolean;
}

const isActive = (ticket: Ticket) => ticket.status !== "closed";

export const INBOX_VIEWS: InboxView[] = [
  { id: "reply", label: "Needs reply", matches: (ticket) => ticket.status === "open" },
  {
    id: "mine",
    label: "Mine",
    matches: (ticket) => isActive(ticket) && ticket.assigneeId === CURRENT_AGENT.id,
  },
  { id: "waiting", label: "Waiting", matches: (ticket) => ticket.status === "waiting" },
  {
    id: "assistant",
    label: `With ${PRODUCT.assistantName}`,
    matches: (ticket) => ticket.status === "assistant",
  },
  { id: "active", label: "All open", matches: isActive },
  { id: "closed", label: "Solved", matches: (ticket) => ticket.status === "closed" },
];

export function inboxView(id: string | null): InboxView {
  return INBOX_VIEWS.find((view) => view.id === id) ?? INBOX_VIEWS[0];
}

export interface InboxFilters {
  view: string | null;
  search: string;
}

export function matchesSearch(ticket: Ticket, search: string): boolean {
  const query = search.trim().toLowerCase().replace(/^#/, "");
  if (!query) return true;
  const { name, email, workspace } = ticket.requester;
  const fields = [String(ticket.number), ticket.subject, name, email, workspace, topicLabel(ticket.topic), ...ticket.tags];
  return fields.some((field) => field.toLowerCase().includes(query));
}

const byUrgencyThenNewest = (a: Ticket, b: Ticket) =>
  Number(b.priority === "urgent") - Number(a.priority === "urgent") || b.updatedAt - a.updatedAt;

export function filterTickets(tickets: Ticket[], { view, search }: InboxFilters): Ticket[] {
  const { id, matches } = inboxView(view);
  const sorter = id === "closed" ? (a: Ticket, b: Ticket) => b.updatedAt - a.updatedAt : byUrgencyThenNewest;
  return tickets
    .filter((ticket) => matches(ticket) && matchesSearch(ticket, search))
    .sort(sorter);
}

export function byUrgency(a: Ticket, b: Ticket): number {
  return PRIORITIES[a.priority].rank - PRIORITIES[b.priority].rank || b.updatedAt - a.updatedAt;
}
