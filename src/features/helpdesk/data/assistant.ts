import { QUANTALOG_ANSWERS } from "../config/answers";
import { STILL_BROKEN } from "../config/product";
import { firstName, oneLine } from "../lib/text";
import type { AnswerEntry, SourceLink, Ticket } from "../types";

export interface AssistantAnswer {
  body: string;
  sources: SourceLink[];
  confident: boolean;
  handOver: boolean;
  topic: string | null;
}

const WANTS_PERSON = /\b(human|person|agent|someone|somebody|representative)\b/i;
const MIN_SCORE = 2;

const HAND_OVER = "I've sent this to our team with everything above. You'll get a reply right here.";

const NOT_SURE = "I don't have a sure answer for that, so I've sent it to our team with everything above. You'll get a reply right here.";

function words(text: string): Set<string> {
  return new Set(text.toLowerCase().match(/[a-z0-9]+/g) ?? []);
}

function score(entry: AnswerEntry, asked: Set<string>): number {
  const count = (list: string[]) => list.filter((word) => asked.has(word)).length;
  return count(entry.keywords) * 2 + count(entry.hints);
}

function findEntry(text: string): AnswerEntry | null {
  const exact = QUANTALOG_ANSWERS.find((entry) => entry.question.toLowerCase() === text.trim().toLowerCase());
  if (exact) return exact;
  const asked = words(text);
  const ranked = QUANTALOG_ANSWERS
    .map((entry) => ({ entry, points: score(entry, asked) }))
    .sort((a, b) => b.points - a.points);
  const [best, next] = ranked;
  if (!best || best.points < MIN_SCORE) return null;
  return next && next.points === best.points ? null : best.entry;
}

function handOver(body: string): AssistantAnswer {
  return { body, sources: [], confident: false, handOver: true, topic: null };
}

export function answerQuestion(text: string): AssistantAnswer {
  if (WANTS_PERSON.test(text) || text.trim() === STILL_BROKEN) return handOver(HAND_OVER);
  const entry = findEntry(text);
  if (!entry) return handOver(NOT_SURE);
  return { body: entry.answer, sources: entry.sources, confident: true, handOver: false, topic: entry.topic };
}

export function lastCustomerMessage(ticket: Ticket): string {
  return ticket.messages.findLast((message) => message.author.type === "customer" && message.kind === "reply")?.body ?? "";
}

export function draftReply(ticket: Ticket): string {
  const asked = ticket.messages
    .filter((message) => message.author.type === "customer" && message.kind === "reply")
    .map((message) => message.body);
  const entry = [...asked].reverse().map(findEntry).find(Boolean) ?? findEntry(ticket.subject);
  const hello = `Hi ${firstName(ticket.requester.name)},`;
  if (entry) return `${hello}\n\n${entry.answer}\n\nTell me if that doesn't fix it and I will look further.`;
  return `${hello}\n\nThanks for the details. I am looking into this now. Could you tell me when it started, and send a screenshot of what you see?`;
}

export function summarise(ticket: Ticket): string {
  const asked = ticket.messages.filter((message) => message.author.type === "customer" && message.kind === "reply");
  const first = oneLine(asked[0]?.body ?? ticket.subject, 200);
  const latest = asked.length > 1 ? oneLine(asked[asked.length - 1].body, 160) : "";
  return latest && latest !== first ? `${first}\n\nLatest: ${latest}` : first;
}
