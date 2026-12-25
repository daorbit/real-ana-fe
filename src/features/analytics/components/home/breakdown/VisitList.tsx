import { FlagImage } from "@/features/analytics/components/home/FlagImage";
import { visitRoute, visitTime } from "@/features/analytics/lib/visitText";
import { num } from "@/shared/lib";
import { countryShortName } from "@/shared/lib/countries";
import type { HomeVisit } from "@/shared/types";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

export type VisitListProps = { visits: HomeVisit[]; online: Set<string>; onChoose: (visit: HomeVisit) => void };

export function VisitList({ visits, online, onChoose }: VisitListProps) {
  return (
    <ul className={classes.feed}>
      {visits.map((visit) => (
        <li key={`${visit.id}-${visit.at}`}>
          <button type="button" onClick={() => onChoose(visit)}>
            <FlagImage code={visit.country} />
            <b>{countryShortName(visit.country)}</b>
            <time dateTime={visit.at}>{visitTime(visit.at)}</time>
            <span title={visit.page}>
              {visitRoute(visit)}
              {online.has(visit.id) && (
                <>
                  , <em>online now</em>
                </>
              )}
              {visit.views > 1 && `, ${num(visit.views)} pages`}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
