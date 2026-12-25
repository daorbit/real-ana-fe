import { useMemo } from "react";
import { BreakdownRow } from "@/features/analytics/components/home/breakdown/BreakdownRow";
import { SourceMark } from "@/features/analytics/components/home/breakdown/SourceMark";
import { mergedSources, stayedText } from "@/features/analytics/lib/homeSources";
import type { HomeDay } from "@/shared/types";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

const MAX_ROWS = 6;

export function SourceRows({ sources }: { sources: HomeDay["sources"] }) {
  const rows = useMemo(() => mergedSources(sources).slice(0, MAX_ROWS), [sources]);
  if (!rows.length) return <p className={classes.empty}>No visitors yet today.</p>;

  return (
    <ul className={classes.rows}>
      {rows.map((source) => (
        <BreakdownRow
          key={source.name}
          mark={<SourceMark name={source.name} />}
          name={source.name}
          detail={stayedText(source.stayed, source.visitors)}
          from={<em>{`${source.pages} ${source.pages === 1 ? "page" : "pages"}`}</em>}
          count={source.visitors}
          highest={rows[0].visitors}
        />
      ))}
    </ul>
  );
}
