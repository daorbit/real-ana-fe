import dayjs from "dayjs";
import type { SearchWebVitals } from "@/shared/types";
import { VITALS, VITAL_RATING } from "@/features/seo/components/panels/performance/vitalMeta";
import { vitalsDeviceLabel } from "../../webVitals";
import classes from "../searchConsole.module.css";

const CORE_KEYS = ["lcp", "inp", "cls"] as const;

function failing(data: SearchWebVitals): string[] {
  return CORE_KEYS.flatMap((key) => {
    const vital = data.metrics[key];
    if (!vital || vital.rating === "good") return [];
    const name = VITALS.find((v) => v.key === key)?.name ?? key;
    return [`${name}: ${VITAL_RATING[vital.rating].label.toLowerCase()}`];
  });
}

export function VitalsSummary({ data }: { data: SearchWebVitals }) {
  const where = vitalsDeviceLabel(data.device);
  const host = data.origin.replace(/^https?:\/\//, "");
  const last = data.periods[data.periods.length - 1];
  const problems = failing(data);

  return (
    <>
      {data.passing === null ? (
        <>
          Google doesn&apos;t have enough data to fully assess <b>{host}</b> {where}.
        </>
      ) : data.passing ? (
        <>
          <b>{host}</b> <span className={classes.headlineUp}>passes</span> Core Web Vitals {where}.
        </>
      ) : (
        <>
          <b>{host}</b> <span className={classes.headlineDown}>doesn&apos;t pass</span> Core Web Vitals {where} yet.
        </>
      )}{" "}
      {problems.length > 0 && `${problems.join(" · ")}. `}
      Real Chrome visits over 28 days{last && ` to ${dayjs(last).format("MMM D")}`}; the date range doesn&apos;t apply.
    </>
  );
}

export function VitalsFallbackSummary({ data }: { data: SearchWebVitals }) {
  return (
    <>
      {data.status === "no_data"
        ? `Google doesn't have enough Chrome visits to report on your site ${vitalsDeviceLabel(data.device)} yet.`
        : "Google's Web vitals data isn't available right now."}{" "}
      These figures come from your own visitors instead, measured by your Quantalog snippet.
    </>
  );
}
