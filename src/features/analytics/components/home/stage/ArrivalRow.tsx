import type { ReactNode } from "react";
import { Meter } from "@/features/analytics/components/home/Meter";
import { num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/arrivals.module.css";

type Props = {
  label: string;
  count: number;
  highest: number;
  detail?: ReactNode;
  selected?: boolean;
  onClick?: () => void;
};

export function ArrivalRow({ label, count, highest, detail, selected, onClick }: Props) {
  const content = (
    <>
      <b>{label}</b>
      <span className={classes.flags}>{detail}</span>
      <strong>{num(count)}</strong>
      <span className={classes.bar}>
        <Meter share={highest ? count / highest : 0} />
      </span>
    </>
  );

  return (
    <li>
      {onClick ? (
        <button type="button" className={classes.row} aria-pressed={selected} onClick={onClick}>
          {content}
        </button>
      ) : (
        <div className={classes.row}>{content}</div>
      )}
    </li>
  );
}
