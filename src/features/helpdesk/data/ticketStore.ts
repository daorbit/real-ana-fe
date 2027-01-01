import { quantalogSeed } from "../config/sampleTickets";
import type { Ticket } from "../types";

const STORAGE_KEY = "quantalog:helpdesk:v2";

const listeners = new Set<() => void>();

function readSaved(): Ticket[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return Array.isArray(saved) ? (saved as Ticket[]) : null;
  } catch {
    return null;
  }
}

function withoutPreviews(tickets: Ticket[]): Ticket[] {
  return tickets.map((ticket) => ({
    ...ticket,
    messages: ticket.messages.map((message) => ({
      ...message,
      attachments: message.attachments?.map(({ id, name, size }) => ({ id, name, size })),
    })),
  }));
}

function save(next: Ticket[]) {
  for (const version of [() => next, () => withoutPreviews(next)]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(version()));
      return;
    } catch {
      continue;
    }
  }
}

let tickets: Ticket[] = readSaved() ?? quantalogSeed();

function publish(next: Ticket[]) {
  tickets = next;
  listeners.forEach((listener) => listener());
}

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  const saved = readSaved();
  if (saved) publish(saved);
});

export function getTickets(): Ticket[] {
  return tickets;
}

export function getTicket(id: string): Ticket | undefined {
  return tickets.find((ticket) => ticket.id === id);
}

export function subscribeTickets(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function nextTicketNumber(): number {
  return tickets.reduce((highest, ticket) => Math.max(highest, ticket.number), 1000) + 1;
}

export function insertTicket(ticket: Ticket) {
  const next = [ticket, ...tickets];
  save(next);
  publish(next);
}

export function updateTicket(id: string, change: (ticket: Ticket) => Ticket) {
  const next = tickets.map((ticket) => (ticket.id === id ? change(ticket) : ticket));
  save(next);
  publish(next);
}
