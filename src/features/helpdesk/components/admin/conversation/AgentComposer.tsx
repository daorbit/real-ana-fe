import { useState } from "react";
import { Button, UnstyledButton } from "@mantine/core";
import { addNote, sendAgentReply } from "../../../data/agentActions";
import { draftReply } from "../../../data/assistant";
import { useComposer } from "../../../hooks/useComposer";
import { firstName } from "../../../lib/text";
import type { Ticket, TicketStatus } from "../../../types";
import { Composer } from "../../chat/Composer";
import { DraftBar } from "./DraftBar";
import classes from "./Conversation.module.css";

type Mode = "reply" | "note";

const MODES: { value: Mode; label: string }[] = [
  { value: "reply", label: "Reply" },
  { value: "note", label: "Note for the team" },
];

function awaitsTeam(ticket: Ticket): boolean {
  const last = ticket.messages.findLast((message) => message.kind === "reply" && message.audience === "all");
  return ticket.status !== "closed" && last?.author.type === "customer";
}

export function AgentComposer({ ticket }: { ticket: Ticket }) {
  const [mode, setMode] = useState<Mode>("reply");
  const replyDraft = useComposer(`agent-${ticket.id}`);
  const noteDraft = useComposer(`note-${ticket.id}`);
  const isNote = mode === "note";
  const composer = isNote ? noteDraft : replyDraft;
  const offerDraft = !isNote && !replyDraft.body && awaitsTeam(ticket);

  const sendReply = (next: TicketStatus) => {
    sendAgentReply(ticket.id, replyDraft.body, replyDraft.attachments, next);
    replyDraft.reset();
  };

  const saveNote = () => {
    addNote(ticket.id, noteDraft.body, noteDraft.attachments);
    noteDraft.reset();
  };

  return (
    <div className={classes.footer}>
      {offerDraft && <DraftBar onUse={() => replyDraft.setBody(draftReply(ticket))} />}
      <Composer
        layout="box"
        composer={composer}
        note={isNote}
        minRows={2}
        label={isNote ? "Note for the team" : "Reply"}
        placeholder={isNote ? "Only your team sees this" : `Write to ${firstName(ticket.requester.name)}`}
        onSend={() => (isNote ? saveNote() : sendReply("waiting"))}
        header={
          <div className={classes.tabs} role="tablist" aria-label="Message type">
            {MODES.map(({ value, label }) => (
              <UnstyledButton
                key={value}
                role="tab"
                aria-selected={mode === value}
                className={classes.tab}
                onClick={() => setMode(value)}
              >
                {label}
              </UnstyledButton>
            ))}
          </div>
        }
        action={
          isNote ? (
            <Button size="sm" className={classes.primary} onClick={saveNote} disabled={!noteDraft.canSend}>
              Save note
            </Button>
          ) : (
            <>
              <Button size="sm" variant="default" className={classes.secondary} onClick={() => sendReply("closed")} disabled={!replyDraft.canSend}>
                Send and solve
              </Button>
              <Button size="sm" className={classes.primary} onClick={() => sendReply("waiting")} disabled={!replyDraft.canSend}>
                Send
              </Button>
            </>
          )
        }
      />
    </div>
  );
}
