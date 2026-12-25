import { BreakdownRow } from "@/features/analytics/components/home/breakdown/BreakdownRow";
import { SourceMark } from "@/features/analytics/components/home/breakdown/SourceMark";
import { pageName, sourceNames, stayedText } from "@/features/analytics/lib/homeSources";
import type { HomeDay } from "@/shared/types";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

const MAX_ROWS = 6;
const MAX_MARKS = 3;

export function PageRows({ pages }: { pages: HomeDay["pages"] }) {
  const rows = pages.slice(0, MAX_ROWS);
  if (!rows.length) return <p className={classes.empty}>No pages read yet today.</p>;

  return (
    <ul className={classes.rows}>
      {rows.map((page) => (
        <BreakdownRow
          key={page.key}
          name={pageName(page.key)}
          detail={stayedText(page.stayed, page.visitors)}
          from={sourceNames(page.sources)
            .slice(0, MAX_MARKS)
            .map((name) => (
              <SourceMark key={name} name={name} />
            ))}
          count={page.visitors}
          highest={rows[0].visitors}
        />
      ))}
    </ul>
  );
}
