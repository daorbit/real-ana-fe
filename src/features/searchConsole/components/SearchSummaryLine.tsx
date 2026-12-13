import { compact } from "@/shared/lib";
import type { SearchPerformance } from "@/shared/types";
import { METRIC_BY_KEY, metricChange } from "../searchMetrics";
import classes from "./searchConsole.module.css";

function plural(n: number, word: string) {
  return `${compact(n)} ${word}${n === 1 ? "" : "s"}`;
}

export function SearchSummaryLine({ data }: { data: SearchPerformance }) {
  const { totals, previous, days } = data;
  const clicks = Math.round(totals.clicks);
  const impressions = Math.round(totals.impressions);
  const change = metricChange(METRIC_BY_KEY.clicks, totals.clicks, previous?.clicks);
  const position = totals.position ? totals.position.toFixed(1) : null;

  return (
    <>
      In the last {days} days Google showed your site <b>{plural(impressions, "time")}</b> and{" "}
      <b>{clicks === 1 ? "1 person" : `${compact(clicks)} people`}</b> clicked through.
      {change && !change.flat && (
        <>
          {" "}Clicks are{" "}
          <span className={change.good ? classes.headlineUp : classes.headlineDown}>
            {change.good ? "up" : "down"} {change.text.replace(/^[+−]/, "")}
          </span>
          .
        </>
      )}
      {position && (
        <>
          {" "}Average position <b>{position}</b>
          {totals.position <= 10 ? ", on page one." : ", beyond page one."}
        </>
      )}
    </>
  );
}
