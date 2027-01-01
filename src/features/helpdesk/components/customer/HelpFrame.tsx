import { Outlet, useMatch } from "react-router-dom";
import { useRequester } from "../../hooks/useRequester";
import { useMyTickets } from "../../hooks/useTickets";
import { HELP_PATH } from "../../lib/paths";
import { FullHeight } from "../FullHeight";
import { TicketRail } from "./TicketRail";
import classes from "./HelpFrame.module.css";

export function HelpFrame() {
  const id = useMatch(`${HELP_PATH}/tickets/:id`)?.params.id;
  const listing = useMatch(`${HELP_PATH}/tickets`) !== null;
  const tickets = useMyTickets(useRequester().id);

  return (
    <FullHeight>
      <div className={classes.frame} data-list={listing || undefined}>
        <div className={classes.rail}>
          <TicketRail tickets={tickets} activeId={id} />
        </div>
        <section className={classes.main}>
          <Outlet />
        </section>
      </div>
    </FullHeight>
  );
}
