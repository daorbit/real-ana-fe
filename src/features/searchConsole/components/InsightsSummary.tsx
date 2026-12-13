import { Fragment } from "react";
import { compact } from "@/shared/lib";
import { ACTION_KINDS, type ActionKind, type InsightAction } from "../insightActions";
import classes from "./insights.module.css";

function kindText(kind: ActionKind, label: string, n: number) {
  if (kind === "opportunity") return `${n} ${n === 1 ? "opportunity" : "opportunities"}`;
  return `${n} ${label.toLowerCase()}`;
}

export function InsightsSummary({
  actions,
  days,
  queries,
  pages,
}: {
  actions: InsightAction[];
  days: number;
  queries: number;
  pages: number;
}) {
  const kinds = ACTION_KINDS.map((k) => ({ ...k, n: actions.filter((a) => a.kind === k.id).length })).filter(
    (k) => k.n > 0,
  );

  return (
    <>
      {actions.length ? (
        <>
          <b>
            {actions.length} thing{actions.length === 1 ? "" : "s"} to do
          </b>{" "}
          this period:{" "}
          {kinds.map((k, i) => (
            <Fragment key={k.id}>
              {i > 0 && ", "}
              <span className={classes.kindText} data-kind={k.id}>
                {kindText(k.id, k.label, k.n)}
              </span>
            </Fragment>
          ))}
          .
        </>
      ) : (
        <>
          <b>Nothing needs your attention</b> right now.
        </>
      )}{" "}
      Ranked by clicks to gain or win back, from {compact(queries)} queries and {compact(pages)} pages in the last {days}{" "}
      days.
    </>
  );
}
