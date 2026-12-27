import { formatMoney, type Currency } from "@/shared/lib/currency";
import { num } from "@/shared/lib/format";
import { BlurredSample } from "@/shared/ui/BlurredSample";
import { rate } from "../lib/revenueLabels";
import type { RevenueRow } from "../types";
import classes from "./Revenue.module.css";

type Props = { rows: RevenueRow[]; column: string; currency: Currency; sample?: boolean };

export function RevenueTable({ rows, column, currency, sample = false }: Props) {
  const top = Math.max(1, ...rows.map((row) => row.revenue));

  if (!rows.length) return <p className={classes.none}>Nothing here for this period yet.</p>;

  const table = (
    <table className={classes.table}>
      <thead>
        <tr>
          <th scope="col">{column}</th>
          <th scope="col" className={classes.num}>Leads</th>
          <th scope="col" className={classes.num}>Customers</th>
          <th scope="col" className={classes.num}>Lead to customer</th>
          <th scope="col" className={classes.num}>Revenue</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <th scope="row" className={classes.name}>
              <span className={classes.nameText} title={row.name}>{row.name}</span>
              <progress className={classes.bar} max={top} value={row.revenue} aria-hidden />
            </th>
            <td className={classes.num}>{num(row.leads)}</td>
            <td className={classes.num}>{num(row.customers)}</td>
            <td className={classes.num}>{rate(row.customers, row.leads)}</td>
            <td className={`${classes.num} ${classes.money}`}>{formatMoney(row.revenue, currency)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return <div className={classes.tableWrap}>{sample ? <BlurredSample>{table}</BlurredSample> : table}</div>;
}
