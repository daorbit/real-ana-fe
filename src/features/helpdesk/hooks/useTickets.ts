import { useMemo, useSyncExternalStore } from "react";
import { SAMPLE_CUSTOMER_ID } from "../config/samplePeople";
import { getTickets, subscribeTickets } from "../data/ticketStore";
import type { Ticket } from "../types";

export function useTickets(): Ticket[] {
  return useSyncExternalStore(subscribeTickets, getTickets);
}

export function useMyTickets(requesterId: string): Ticket[] {
  const tickets = useTickets();
  return useMemo(
    () =>
      tickets
        .filter(({ requester }) => requester.id === requesterId || requester.id === SAMPLE_CUSTOMER_ID)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [tickets, requesterId]
  );
}
