import { StatTile, StatTileGrid } from "@/shared/ui/StatTile";
import { formatMoney, type Currency } from "@/shared/lib/currency";
import { num } from "@/shared/lib/format";
import { rate } from "../lib/revenueLabels";
import type { RevenueTotals as Totals } from "../types";
import classes from "./Revenue.module.css";

export function RevenueTotals({ totals, currency, invoicingOn }: { totals: Totals; currency: Currency; invoicingOn: boolean }) {
  const money = (amount: number) => formatMoney(amount, currency);

  return (
    <div className={classes.totals}>
      <StatTileGrid>
        <StatTile label="Revenue" value={money(totals.revenue)} />
        <StatTile label="Leads" value={num(totals.leads)} />
        <StatTile label="Paying customers" value={num(totals.customers)} note={`${rate(totals.customers, totals.leads)} of leads`} />
        <StatTile label="Revenue per lead" value={money(totals.revenuePerLead)} />
      </StatTileGrid>
      <dl className={classes.split}>
        <div className={classes.splitItem}>
          <dt>Form payments</dt>
          <dd>{money(totals.formPayments)}</dd>
        </div>
        {invoicingOn && (
          <>
            <div className={classes.splitItem}>
              <dt>Paid invoices</dt>
              <dd>{money(totals.invoices)}</dd>
            </div>
            <div className={classes.splitItem}>
              <dt>Not from a form</dt>
              <dd>{money(totals.unattributed)}</dd>
            </div>
          </>
        )}
      </dl>
    </div>
  );
}
