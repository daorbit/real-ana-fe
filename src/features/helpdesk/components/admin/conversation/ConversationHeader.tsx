import { ActionIcon, Button, Tooltip } from "@mantine/core";
import { Check, PanelRight, RotateCcw } from "lucide-react";
import { closeTicket, setStatus } from "../../../data/agentActions";
import type { Ticket } from "../../../types";
import { PaneHeader } from "../../ui/PaneHeader";
import classes from "./Conversation.module.css";

interface Props {
  ticket: Ticket;
  onBack: () => void;
  onDetails: () => void;
}

export function ConversationHeader({ ticket, onBack, onDetails }: Props) {
  return (
    <PaneHeader
      title={ticket.subject}
      subtitle={`Ticket ${ticket.number} from ${ticket.requester.name}`}
      onBack={onBack}
      backLabel="Back to tickets"
      actions={
        <>
          {ticket.status === "closed" ? (
            <Button variant="default" size="sm" leftSection={<RotateCcw size={15} />} onClick={() => setStatus(ticket.id, "open")}>
              Open again
            </Button>
          ) : (
            <Button variant="default" size="sm" leftSection={<Check size={16} />} onClick={() => closeTicket(ticket.id, "solved")}>
              Solve
            </Button>
          )}
          <Tooltip label="Ticket details" withArrow>
            <ActionIcon
              variant="default"
              size={36}
              radius={10}
              className={classes.detailsButton}
              onClick={onDetails}
              aria-label="Ticket details"
            >
              <PanelRight size={17} />
            </ActionIcon>
          </Tooltip>
        </>
      }
    />
  );
}
