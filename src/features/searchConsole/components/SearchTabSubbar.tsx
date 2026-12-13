import type { ReactNode } from "react";
import { DOCS_SLUGS, docsUrl } from "@/shared/lib/docsSlugs";
import classes from "./searchConsole.module.css";

export function SearchTabSubbar({
  intro,
  summary,
  aside,
}: {
  intro: string;
  summary?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className={classes.subbar}>
      {summary ? (
        <p className={classes.tabSummary}>{summary}</p>
      ) : (
        <p className={classes.tabIntro}>
          {intro}{" "}
          <a href={docsUrl(DOCS_SLUGS.searchVisibility)} target="_blank" rel="noreferrer" className={classes.learnMore}>
            Learn more
          </a>
        </p>
      )}
      {aside}
    </div>
  );
}
