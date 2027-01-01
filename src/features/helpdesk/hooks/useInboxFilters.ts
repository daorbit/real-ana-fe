import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { filterTickets } from "../lib/inboxViews";
import type { Ticket } from "../types";

export function useInboxFilters(tickets: Ticket[]) {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const view = params.get("view");

  const visible = useMemo(() => filterTickets(tickets, { view, search }), [tickets, view, search]);

  return {
    view,
    search,
    visible,
    setSearch,
    setView: (next: string) =>
      setParams((current) => {
        current.set("view", next);
        return current;
      }),
  };
}

export type InboxFilterControls = ReturnType<typeof useInboxFilters>;
