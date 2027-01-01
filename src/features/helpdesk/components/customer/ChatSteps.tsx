import { teamMember } from "../../config/team";
import { lastTeamReplier } from "../../lib/customerStatus";
import { firstName } from "../../lib/text";
import type { Ticket } from "../../types";
import classes from "./ChatSteps.module.css";

interface StepLabel {
  full: string;
  short: string;
}

function helper(ticket: Ticket): StepLabel {
  const name = lastTeamReplier(ticket) ?? teamMember(ticket.assigneeId)?.name;
  if (!name) return { full: "Our team is helping you", short: "With our team" };
  return { full: `${firstName(name)} is helping you`, short: `With ${firstName(name)}` };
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
  const labels: StepLabel[] = [
    { full: "Sent to our team", short: "Sent" },
    helper(ticket),
    { full: "Solved", short: "Solved" },
  ];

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
          <span className={classes.label}>{label.full}</span>
          <span className={classes.short}>{label.short}</span>
        </li>
      ))}
    </ol>
  );
}
