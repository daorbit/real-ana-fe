import type { AuthorType, TicketMessage } from "../types";
import { MINUTE, dayKey, dayLabel } from "./time";

const GROUP_GAP = 5 * MINUTE;

export interface TimelineEntry {
  message: TicketMessage;
  day: string | null;
  startsGroup: boolean;
}

export function buildTimeline(messages: TicketMessage[]): TimelineEntry[] {
  return messages.map((message, index) => {
    const previous = messages[index - 1];
    const newDay = !previous || dayKey(previous.at) !== dayKey(message.at);
    const sameSpeaker =
      previous?.kind === message.kind &&
      previous.author.type === message.author.type &&
      previous.author.name === message.author.name &&
      message.at - previous.at < GROUP_GAP;
    return { message, day: newDay ? dayLabel(message.at) : null, startsGroup: newDay || !sameSpeaker };
  });
}

export function eventText(message: TicketMessage, viewerType: AuthorType, viewerName: string): string {
  if (message.author.type === "system") return message.body;
  const own = message.author.type === viewerType && message.author.name === viewerName;
  if (own && message.body.startsWith("is ")) return `You are ${message.body.slice(3)}`;
  return `${own ? "You" : message.author.name} ${message.body}`;
}
