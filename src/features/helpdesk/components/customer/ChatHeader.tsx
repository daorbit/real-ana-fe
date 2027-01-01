import { Button } from "@mantine/core";
import { Check, Headset } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ASK_FOR_PERSON } from "../../config/product";
import { markSolved, sendCustomerMessage } from "../../data/customerActions";
import { HELP_PATH } from "../../lib/paths";
import type { Ticket } from "../../types";
import { PaneHeader } from "../ui/PaneHeader";

interface Props {
  ticket: Ticket;
  busy: boolean;
}

export function ChatHeader({ ticket, busy }: Props) {
  const navigate = useNavigate();
  const withAssistant = ticket.status === "assistant";

  return (
    <PaneHeader
      title={ticket.subject}
      subtitle={`Ticket ${ticket.number}`}
      onBack={() => navigate(`${HELP_PATH}/tickets`)}
      backLabel="Your tickets"
      actions={
        withAssistant ? (
          <Button
            variant="default"
            size="sm"
            leftSection={<Headset size={16} />}
            disabled={busy}
            onClick={() => sendCustomerMessage(ticket.id, ASK_FOR_PERSON, [])}
          >
            Talk to a person
          </Button>
        ) : (
          ticket.status !== "closed" && (
            <Button variant="default" size="sm" leftSection={<Check size={16} />} onClick={() => markSolved(ticket.id)}>
              It's solved
            </Button>
          )
        )
      }
    />
  );
}
