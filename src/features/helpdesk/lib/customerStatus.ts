import { PRODUCT } from "../config/product";
import type { PillTone } from "../components/ui/StatusPill";
import type { Ticket } from "../types";
import { firstName } from "./text";

export interface CustomerStatus {
  label: string;
  tone: PillTone;
}

export function lastTeamReplier(ticket: Ticket): string | null {
  const last = ticket.messages.findLast((message) => message.kind === "reply" && message.audience === "all");
  return last?.author.type === "agent" ? last.author.name : null;
}

export function customerStatus(ticket: Ticket): CustomerStatus {
  if (ticket.status === "closed") return { label: "Solved", tone: "good" };
  if (ticket.status === "assistant") return { label: `With ${PRODUCT.assistantName}`, tone: "idle" };
  const replier = lastTeamReplier(ticket);
  if (replier) return { label: `${firstName(replier)} replied`, tone: "live" };
  return { label: "With our team", tone: "warn" };
}
