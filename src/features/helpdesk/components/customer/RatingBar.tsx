import { Button, UnstyledButton } from "@mantine/core";
import { Frown, Meh, RotateCcw, Smile, type LucideIcon } from "lucide-react";
import { rateTicket, reopenAsCustomer } from "../../data/customerActions";
import { RATINGS, RATING_ORDER } from "../../lib/ticketMeta";
import type { RatingScore, Ticket } from "../../types";
import classes from "./RatingBar.module.css";

const ICONS: Record<RatingScore, LucideIcon> = { bad: Frown, okay: Meh, great: Smile };

export function RatingBar({ ticket }: { ticket: Ticket }) {
  const rated = ticket.rating?.score;

  return (
    <div className={classes.bar}>
      <div className={classes.text}>
        <p className={classes.title}>{rated ? "Thanks for telling us" : "How did we do?"}</p>
        <p className={classes.hint}>{rated ? "Our team reads every rating." : "Pick one. It takes a second."}</p>
      </div>
      <div className={classes.scores} role="group" aria-label="Rate this conversation">
        {RATING_ORDER.map((score) => {
          const Icon = ICONS[score];
          return (
            <UnstyledButton
              key={score}
              className={classes.score}
              data-selected={rated === score || undefined}
              aria-pressed={rated === score}
              onClick={() => rateTicket(ticket.id, score, "")}
            >
              <Icon size={22} strokeWidth={1.8} aria-hidden />
              {RATINGS[score]}
            </UnstyledButton>
          );
        })}
      </div>
      <Button
        variant="default"
        className={classes.reopen}
        leftSection={<RotateCcw size={15} />}
        onClick={() => reopenAsCustomer(ticket.id)}
      >
        Open again
      </Button>
    </div>
  );
}
