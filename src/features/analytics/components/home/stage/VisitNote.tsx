import { FlagImage } from "@/features/analytics/components/home/FlagImage";
import { isDirect, trafficSource } from "@/features/analytics/lib/homeSources";
import { visitTime } from "@/features/analytics/lib/visitText";
import { num } from "@/shared/lib";
import { countryShortName } from "@/shared/lib/countries";
import type { HomeVisit } from "@/shared/types";
import classes from "@/features/analytics/components/home/stage/homeStage.module.css";

export function VisitNote({ visit, others }: { visit: HomeVisit; others: number }) {
  const source = trafficSource(visit.source);

  return (
    <>
      <span className={classes.noteTitle}>
        <FlagImage code={visit.country} />
        {countryShortName(visit.country)}
        <time dateTime={visit.at}>{visitTime(visit.at)}</time>
      </span>
      {isDirect(source) ? "Came straight" : `From ${source}`} to {visit.page === "/" ? "the homepage" : visit.page}.{" "}
      {visit.views > 1 ? `Read ${num(visit.views)} pages.` : "Left after one page."}
      {others > 0 && ` ${num(others)} more arrived this hour.`}
    </>
  );
}
