import { Lock } from "lucide-react";
import { PRODUCT } from "../../config/product";
import { clockTime, fullDate } from "../../lib/time";
import type { TimelineEntry } from "../../lib/timeline";
import type { Ticket } from "../../types";
import { AttachmentList } from "./AttachmentList";
import { AuthorAvatar } from "./AuthorAvatar";
import { MessageBody } from "./MessageBody";
import { SourceLinks } from "./SourceLinks";
import type { ChatViewer } from "./viewer";
import classes from "./MessageItem.module.css";

interface Props {
  entry: TimelineEntry;
  viewer: ChatViewer;
  ticket?: Ticket;
}

function authorLabel({ author, kind }: TimelineEntry["message"], own: boolean, viewer: ChatViewer): string {
  const name = own ? "You" : author.name;
  if (kind === "note") return `${name}, note for the team`;
  if (author.type === "agent" && viewer.type === "customer") return `${name}, ${PRODUCT.name} team`;
  return name;
}

export function MessageItem({ entry, viewer, ticket }: Props) {
  const { message, startsGroup } = entry;
  const { author, kind, body, at, attachments = [], sources = [] } = message;
  const own = author.type === viewer.type && author.name === viewer.name;
  const fromCustomer = author.type === "customer";
  const end = viewer.type === "customer" ? fromCustomer : !fromCustomer;
  const tone = kind === "note" ? "note" : end ? "mine" : "theirs";

  return (
    <div className={classes.item} data-end={end || undefined} data-start-group={startsGroup || undefined}>
      {!end && (
        <div className={classes.mark}>{startsGroup && <AuthorAvatar author={author} ticket={ticket} />}</div>
      )}
      <div className={classes.stack}>
        {startsGroup && (
          <div className={classes.head}>
            {kind === "note" && <Lock size={12} aria-hidden />}
            <span className={classes.author}>{authorLabel(message, own, viewer)}</span>
            <time dateTime={new Date(at).toISOString()} title={fullDate(at)}>
              {clockTime(at)}
            </time>
          </div>
        )}
        {body && (
          <div className={classes.bubble} data-tone={tone}>
            <MessageBody text={body} />
            <SourceLinks sources={sources} />
          </div>
        )}
        <AttachmentList attachments={attachments} />
      </div>
    </div>
  );
}
