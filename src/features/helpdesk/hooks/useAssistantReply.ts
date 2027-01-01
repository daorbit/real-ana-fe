import { useEffect } from "react";
import { answerAsAssistant, needsAssistant } from "../data/customerActions";
import type { Ticket } from "../types";

const THINKING_MS = 1400;

export function useAssistantReply(ticket: Ticket | undefined): boolean {
  const id = ticket?.id;
  const typing = ticket ? needsAssistant(ticket) : false;

  useEffect(() => {
    if (!id || !typing) return;
    const timer = setTimeout(() => answerAsAssistant(id), THINKING_MS);
    return () => clearTimeout(timer);
  }, [id, typing]);

  return typing;
}
