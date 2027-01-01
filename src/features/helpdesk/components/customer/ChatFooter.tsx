import { PRODUCT } from "../../config/product";
import { sendCustomerMessage } from "../../data/customerActions";
import { useComposer } from "../../hooks/useComposer";
import type { Ticket } from "../../types";
import { Composer } from "../chat/Composer";
import { ChatDock } from "./ChatDock";
import { RatingBar } from "./RatingBar";

export function ChatFooter({ ticket }: { ticket: Ticket }) {
  const composer = useComposer(`customer-${ticket.id}`);

  if (ticket.status === "closed") {
    return (
      <ChatDock>
        <RatingBar ticket={ticket} />
      </ChatDock>
    );
  }

  const send = () => {
    sendCustomerMessage(ticket.id, composer.body, composer.attachments);
    composer.reset();
  };

  return (
    <ChatDock>
      <Composer
        composer={composer}
        label="Your message"
        placeholder={ticket.status === "assistant" ? `Write to ${PRODUCT.assistantName}` : "Write to our team"}
        autoFocus
        onSend={send}
      />
    </ChatDock>
  );
}
