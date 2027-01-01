import { Fragment, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { buildTimeline, eventText } from "../../lib/timeline";
import type { Ticket, TicketMessage } from "../../types";
import { MessageItem } from "./MessageItem";
import { TypingRow } from "./TypingRow";
import type { ChatViewer } from "./viewer";
import classes from "./MessageList.module.css";

const NEAR_BOTTOM = 120;

interface Props {
  viewer: ChatViewer;
  ticket?: Ticket;
  messages?: TicketMessage[];
  typing?: boolean;
  extra?: ReactNode;
}

export function MessageList({ viewer, ticket, messages = ticket?.messages ?? [], typing = false, extra }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const visible = useMemo(
    () => (viewer.type === "customer" ? messages.filter((message) => message.audience === "all") : messages),
    [messages, viewer.type]
  );
  const timeline = useMemo(() => buildTimeline(visible), [visible]);
  const last = visible[visible.length - 1];
  const sentByViewer = last?.author.type === viewer.type && last.author.name === viewer.name;
  const hasExtra = Boolean(extra);

  useLayoutEffect(() => {
    const box = scroller.current;
    if (box && (pinned.current || sentByViewer)) box.scrollTop = box.scrollHeight;
  }, [visible.length, typing, sentByViewer, hasExtra]);

  const trackPosition = () => {
    const box = scroller.current;
    if (box) pinned.current = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_BOTTOM;
  };

  return (
    <div ref={scroller} className={classes.scroller} onScroll={trackPosition}>
      <div className={classes.inner} role="log" aria-label="Conversation">
        {timeline.map((entry) => (
          <Fragment key={entry.message.id}>
            {entry.day && <div className={classes.day}>{entry.day}</div>}
            {entry.message.kind === "event" ? (
              <div className={classes.event}>{eventText(entry.message, viewer.type, viewer.name)}</div>
            ) : (
              <MessageItem entry={entry} viewer={viewer} ticket={ticket} />
            )}
          </Fragment>
        ))}
        {typing && <TypingRow />}
        {extra && !typing && <div className={classes.extra}>{extra}</div>}
      </div>
    </div>
  );
}
