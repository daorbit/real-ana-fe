import { teamMember } from "../../config/team";
import { lastTeamReplier } from "../../lib/customerStatus";
import { firstName } from "../../lib/text";
import type { Ticket } from "../../types";
import classes from "./ChatSteps.module.css";

function helper(ticket: Ticket): string {
  const name = lastTeamReplier(ticket) ?? teamMember(ticket.assigneeId)?.name;
  return name ? `${firstName(name)} is helping you` : "Our team is helping you";
}

function reached(ticket: Ticket): number {
  if (ticket.status === "closed") return 2;
  const since = ticket.handedOffAt ?? 0;
  const answered = ticket.messages.some(
    (message) => message.kind === "reply" && message.author.type === "agent" && message.at >= since
  );
  return answered || ticket.assigneeId ? 1 : 0;
}

export function ChatSteps({ ticket }: { ticket: Ticket }) {
  if (ticket.handedOffAt === null) return null;
  const step = reached(ticket);
  const labels = ["Sent to our team", helper(ticket), "Solved"];

  return (
    <ol className={classes.steps} aria-label="Progress">
      {labels.map((label, index) => (
        <li
          key={index}
          className={classes.step}
          data-done={index <= step || undefined}
          aria-current={index === step ? "step" : undefined}
        >
          <span className={classes.dot} aria-hidden />
          <span className={classes.label}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
