import { useEffect, useState } from "react";
import { Drawer } from "@mantine/core";
import { MessagesSquare } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { EmptyState } from "@/shared/ui/EmptyState";
import { ConversationPane } from "../../components/admin/conversation/ConversationPane";
import { DetailsPanel } from "../../components/admin/details/DetailsPanel";
import { InboxList } from "../../components/admin/inbox/InboxList";
import classes from "../../components/admin/Inbox.module.css";
import { readByTeam } from "../../data/agentActions";
import { useInboxFilters } from "../../hooks/useInboxFilters";
import { useTickets } from "../../hooks/useTickets";
import { DESK_PATH } from "../../lib/paths";

export function InboxPage() {
  const { id } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const tickets = useTickets();
  const controls = useInboxFilters(tickets);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const ticket = tickets.find((item) => item.id === id);
  const unread = ticket?.unreadByTeam ?? false;

  useEffect(() => {
    if (id && unread) readByTeam(id);
  }, [id, unread]);

  return (
    <div className={classes.frame} data-reading={id ? true : undefined}>
      <div className={classes.list}>
        <InboxList tickets={tickets} controls={controls} activeId={id} />
      </div>
      <div className={classes.conversation}>
        {ticket ? (
          <ConversationPane
            key={ticket.id}
            ticket={ticket}
            onBack={() => navigate(`${DESK_PATH}${search}`)}
            onDetails={() => setDetailsOpen(true)}
          />
        ) : (
          <EmptyState
            icon={MessagesSquare}
            title={id ? "This ticket isn't here" : "Pick a ticket"}
            description={id ? "It may have been removed." : "The conversation opens here."}
          />
        )}
      </div>
      {ticket && (
        <aside className={classes.details} aria-label="Ticket details">
          <DetailsPanel ticket={ticket} />
        </aside>
      )}
      {ticket && (
        <Drawer
          opened={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          position="right"
          size={360}
          title="Ticket details"
          padding="lg"
        >
          <DetailsPanel ticket={ticket} onOpenTicket={() => setDetailsOpen(false)} />
        </Drawer>
      )}
    </div>
  );
}
