import { Select } from "@mantine/core";
import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import { TOPIC_OPTIONS } from "../../../config/product";
import { ASSIGNEE_OPTIONS } from "../../../config/team";
import { setAssignee, setPriority, setStatus, setTopic } from "../../../data/agentActions";
import { PRIORITY_OPTIONS, RATINGS, STATUS_OPTIONS } from "../../../lib/ticketMeta";
import type { Ticket } from "../../../types";
import { Face } from "../../ui/Face";
import { PastTickets } from "./PastTickets";
import classes from "./Details.module.css";

interface Props {
  ticket: Ticket;
  onOpenTicket?: () => void;
}

export function DetailsPanel({ ticket, onOpenTicket }: Props) {
  const { requester } = ticket;

  return (
    <div className={classes.panel}>
      <div className={classes.person}>
        <Face src={requester.avatar} size={48} />
        <div className={classes.personText}>
          <p className={classes.name}>{requester.name}</p>
          <a href={`mailto:${requester.email}`} className={classes.email} translate="no">
            {requester.email}
          </a>
        </div>
      </div>

      {ticket.summary && (
        <section className={classes.section}>
          <h3 className={classes.heading}>What happened</h3>
          <div className={classes.summary}>
            <OrbitMark size={22} />
            <p className={classes.summaryText}>{ticket.summary}</p>
          </div>
        </section>
      )}

      <section className={classes.section}>
        <div className={classes.fields}>
          {ticket.status !== "assistant" && (
            <Select
              label="Status"
              allowDeselect={false}
              data={STATUS_OPTIONS}
              value={ticket.status}
              onChange={(value) => value && setStatus(ticket.id, value as Ticket["status"])}
            />
          )}
          <Select
            label="Assigned to"
            placeholder="No one"
            clearable
            data={ASSIGNEE_OPTIONS}
            value={ticket.assigneeId}
            onChange={(value) => setAssignee(ticket.id, value)}
          />
          <Select
            label="Priority"
            allowDeselect={false}
            data={PRIORITY_OPTIONS}
            value={ticket.priority}
            onChange={(value) => value && setPriority(ticket.id, value as Ticket["priority"])}
          />
          <Select
            label="Topic"
            allowDeselect={false}
            data={TOPIC_OPTIONS}
            value={ticket.topic}
            onChange={(value) => value && setTopic(ticket.id, value)}
          />
        </div>
      </section>

      <section className={classes.section}>
        <dl className={classes.facts}>
          <div className={classes.fact}>
            <dt>Workspace</dt>
            <dd>{requester.workspace}</dd>
          </div>
          <div className={classes.fact}>
            <dt>Plan</dt>
            <dd>{requester.plan}</dd>
          </div>
          {ticket.rating && (
            <div className={classes.fact}>
              <dt>Rating</dt>
              <dd>{RATINGS[ticket.rating.score]}</dd>
            </div>
          )}
        </dl>
      </section>

      <PastTickets ticket={ticket} onOpenTicket={onOpenTicket} />
    </div>
  );
}
