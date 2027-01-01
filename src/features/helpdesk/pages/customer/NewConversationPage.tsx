import { useMemo } from "react";
import { Button } from "@mantine/core";
import { MessagesSquare } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Composer } from "../../components/chat/Composer";
import { MessageList } from "../../components/chat/MessageList";
import type { ChatViewer } from "../../components/chat/viewer";
import { ChatDock } from "../../components/customer/ChatDock";
import { QuickQuestions } from "../../components/customer/QuickQuestions";
import { PaneHeader } from "../../components/ui/PaneHeader";
import { PRODUCT } from "../../config/product";
import { startChat } from "../../data/customerActions";
import { ASSISTANT_AUTHOR } from "../../data/messages";
import { useComposer } from "../../hooks/useComposer";
import { useRequester } from "../../hooks/useRequester";
import { HELP_PATH } from "../../lib/paths";
import { firstName } from "../../lib/text";
import type { TicketMessage } from "../../types";
import classes from "./NewConversationPage.module.css";

function greeting(name: string): TicketMessage {
  return {
    id: "greeting",
    kind: "reply",
    audience: "all",
    author: ASSISTANT_AUTHOR,
    body: `Hi ${firstName(name)}, I'm ${PRODUCT.assistantName}. Tell me what went wrong in your own words, or pick one of these.`,
    at: Date.now(),
  };
}

export function NewConversationPage() {
  const navigate = useNavigate();
  const requester = useRequester();
  const composer = useComposer("new-chat");
  const messages = useMemo(() => [greeting(requester.name)], [requester.name]);
  const viewer: ChatViewer = { type: "customer", name: requester.name };

  const open = (body: string, attachments = composer.attachments) => {
    const id = startChat(requester, body, attachments);
    composer.reset();
    navigate(`${HELP_PATH}/tickets/${id}`);
  };

  return (
    <>
      <PaneHeader
        title="New conversation"
        subtitle={`${PRODUCT.assistantName} answers first. You can ask for a person any time.`}
        actions={
          <Button
            component={Link}
            to={`${HELP_PATH}/tickets`}
            variant="default"
            size="sm"
            className={classes.tickets}
            leftSection={<MessagesSquare size={16} />}
          >
            Your tickets
          </Button>
        }
      />
      <MessageList
        viewer={viewer}
        messages={messages}
        extra={<QuickQuestions onPick={(question) => open(question, [])} />}
      />
      <ChatDock>
        <Composer
          composer={composer}
          label="Your question"
          placeholder={`Ask anything about ${PRODUCT.name}`}
          autoFocus
          onSend={() => open(composer.body)}
        />
      </ChatDock>
    </>
  );
}
