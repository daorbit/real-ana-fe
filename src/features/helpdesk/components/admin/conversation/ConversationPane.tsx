import type { Ticket } from "../../../types";
import { MessageList } from "../../chat/MessageList";
import { AGENT_VIEWER } from "../../chat/viewer";
import { AgentComposer } from "./AgentComposer";
import { ConversationHeader } from "./ConversationHeader";
import classes from "./Conversation.module.css";

interface Props {
  ticket: Ticket;
  onBack: () => void;
  onDetails: () => void;
}

export function ConversationPane({ ticket, onBack, onDetails }: Props) {
  return (
    <main className={classes.pane}>
      <ConversationHeader ticket={ticket} onBack={onBack} onDetails={onDetails} />
      <MessageList ticket={ticket} viewer={AGENT_VIEWER} />
      <AgentComposer ticket={ticket} />
    </main>
  );
}
