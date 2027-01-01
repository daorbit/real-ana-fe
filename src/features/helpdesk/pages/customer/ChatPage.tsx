import { useEffect, type ReactNode } from "react";
import { MessageCircleQuestion } from "lucide-react";
import { useParams } from "react-router-dom";
import { EmptyState } from "@/shared/ui/EmptyState";
import { MessageList } from "../../components/chat/MessageList";
import { customerViewer } from "../../components/chat/viewer";
import { AnswerActions } from "../../components/customer/AnswerActions";
import { ChatFooter } from "../../components/customer/ChatFooter";
import { ChatHeader } from "../../components/customer/ChatHeader";
import { ChatSteps } from "../../components/customer/ChatSteps";
import { readByCustomer } from "../../data/customerActions";
import { useAssistantReply } from "../../hooks/useAssistantReply";
import { useRequester } from "../../hooks/useRequester";
import { useMyTickets } from "../../hooks/useTickets";
import { HELP_PATH } from "../../lib/paths";
import type { Ticket } from "../../types";

function nextStep(ticket: Ticket): ReactNode {
  const last = ticket.messages[ticket.messages.length - 1];
  if (ticket.status !== "assistant" || last?.author.type !== "assistant") return null;
  if (last.confident) return <AnswerActions ticketId={ticket.id} />;
  return null;
}

export function ChatPage() {
  const { id } = useParams();
  const ticket = useMyTickets(useRequester().id).find((item) => item.id === id);
  const typing = useAssistantReply(ticket);
  const unread = ticket?.unreadByCustomer ?? false;

  useEffect(() => {
    if (id && unread) readByCustomer(id);
  }, [id, unread]);

  if (!ticket) {
    return (
      <EmptyState
        icon={MessageCircleQuestion}
        title="We can't find this ticket"
        description="It may belong to another account."
        action={{ label: "Start a new conversation", to: HELP_PATH }}
      />
    );
  }

  return (
    <>
      <ChatHeader ticket={ticket} busy={typing} />
      <ChatSteps ticket={ticket} />
      <MessageList
        key={ticket.id}
        ticket={ticket}
        viewer={customerViewer(ticket)}
        typing={typing}
        extra={nextStep(ticket)}
      />
      <ChatFooter key={`footer-${ticket.id}`} ticket={ticket} />
    </>
  );
}
