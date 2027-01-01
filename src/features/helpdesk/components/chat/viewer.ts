import { CURRENT_AGENT } from "../../config/team";
import type { Ticket } from "../../types";

export interface ChatViewer {
  type: "customer" | "agent";
  name: string;
}

export const AGENT_VIEWER: ChatViewer = { type: "agent", name: CURRENT_AGENT.name };

export function customerViewer(ticket: Ticket): ChatViewer {
  return { type: "customer", name: ticket.requester.name };
}
