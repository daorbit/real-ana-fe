import { Inbox } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { FilterChips } from "@/shared/ui/FilterChips";
import type { InboxFilterControls } from "../../../hooks/useInboxFilters";
import { INBOX_VIEWS, inboxView } from "../../../lib/inboxViews";
import type { Ticket } from "../../../types";
import { SearchField } from "../../ui/SearchField";
import { InboxRow } from "./InboxRow";
import classes from "./InboxList.module.css";

interface Props {
  tickets: Ticket[];
  controls: InboxFilterControls;
  activeId: string | undefined;
}

export function InboxList({ tickets, controls, activeId }: Props) {
  const view = inboxView(controls.view);
  const chips = INBOX_VIEWS.map((item) => ({
    value: item.id,
    label: item.label,
    count: String(tickets.filter(item.matches).length),
  }));

  return (
    <section className={classes.pane} aria-label="Tickets">
      <div className={classes.head}>
        <SearchField
          value={controls.search}
          onChange={controls.setSearch}
          label="Search tickets"
          placeholder="Name, subject or number"
        />
        <FilterChips value={view.id} onChange={controls.setView} data={chips} ariaLabel="Ticket views" wrap />
      </div>
      <nav className={classes.list} aria-label="Ticket list">
        {controls.visible.map((ticket) => (
          <InboxRow key={ticket.id} ticket={ticket} active={ticket.id === activeId} />
        ))}
        {!controls.visible.length && (
          <EmptyState
            compact
            icon={Inbox}
            title={controls.search ? "No tickets match" : view.id === "reply" ? "All caught up" : "Nothing here"}
            description={controls.search ? "Try another word or a ticket number." : "New tickets show up here as soon as they arrive."}
          />
        )}
      </nav>
    </section>
  );
}
