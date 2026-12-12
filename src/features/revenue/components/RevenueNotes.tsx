import { Link } from "react-router-dom";
import type { WorkspaceRevenue } from "../types";
import classes from "./Revenue.module.css";

function money(amountMinor: number, currency: string) {
  return `${(amountMinor / 100).toLocaleString(undefined, { maximumFractionDigits: 0 })} ${currency}`;
}

export function RevenueNotes({ data }: { data: WorkspaceRevenue }) {
  const unconverted = data.unconverted.map((entry) => money(entry.amount, entry.currency)).join(", ");

  return (
    <>
      {!data.invoicingOn && (
        <p className={classes.note}>
          Turn on <Link to="/app/apps">Invoicing</Link> to count paid invoices against the lead that brought each client.
        </p>
      )}
      {unconverted && <p className={classes.note}>Also paid in other currencies, not included above: {unconverted}.</p>}
      {data.truncated && <p className={classes.note}>This period has more responses than one view can read, so older leads are left out.</p>}
    </>
  );
}
