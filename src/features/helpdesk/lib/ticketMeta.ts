import { PRODUCT } from "../config/product";
import type { PillTone } from "../components/ui/StatusPill";
import type { CloseReason, RatingScore, TicketPriority, TicketStatus } from "../types";

export const STATUSES: Record<TicketStatus, { label: string; tone: PillTone }> = {
  assistant: { label: `With ${PRODUCT.assistantName}`, tone: "idle" },
  open: { label: "Needs reply", tone: "warn" },
  progress: { label: "Working on it", tone: "live" },
  waiting: { label: "Waiting for customer", tone: "idle" },
  closed: { label: "Solved", tone: "good" },
};

export const STATUS_ORDER: TicketStatus[] = ["assistant", "open", "progress", "waiting", "closed"];

export const STATUS_OPTIONS = STATUS_ORDER.filter((status) => status !== "assistant").map((value) => ({
  value,
  label: STATUSES[value].label,
}));

export const PRIORITIES: Record<TicketPriority, { label: string; rank: number }> = {
  urgent: { label: "Urgent", rank: 0 },
  high: { label: "High", rank: 1 },
  normal: { label: "Normal", rank: 2 },
  low: { label: "Low", rank: 3 },
};

export const PRIORITY_OPTIONS = (Object.keys(PRIORITIES) as TicketPriority[]).map((value) => ({
  value,
  label: PRIORITIES[value].label,
}));

export const CLOSE_REASONS: Record<CloseReason, { event: string }> = {
  solved: { event: "marked this as solved" },
  no_reply: { event: "closed this ticket, as there was no reply" },
  duplicate: { event: "closed this ticket, as it is already in another one" },
  out_of_scope: { event: "closed this ticket, as it is something we can't help with" },
};

export const RATINGS: Record<RatingScore, string> = { bad: "Bad", okay: "Okay", great: "Great" };

export const RATING_ORDER = Object.keys(RATINGS) as RatingScore[];
