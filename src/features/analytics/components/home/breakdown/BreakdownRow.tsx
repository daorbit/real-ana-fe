import type { ReactNode } from "react";
import { Meter } from "@/features/analytics/components/home/Meter";
import { num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

type Props = {
  mark?: ReactNode;
  name: string;
  detail: string;
  from: ReactNode;
  count: number;
  highest: number;
  keepFrom?: boolean;
};

export function BreakdownRow({ mark, name, detail, from, count, highest, keepFrom = false }: Props) {
  return (
    <li data-keep-from={keepFrom || undefined}>
      <div className={classes.what}>
        {mark}
        <div>
          <b title={name}>{name}</b>
          <small>{detail}</small>
        </div>
      </div>
      <div className={classes.from}>{from}</div>
      <div className={classes.share}>
        <Meter share={highest ? count / highest : 0} />
      </div>
      <div className={classes.count}>{num(count)}</div>
    </li>
  );
}
