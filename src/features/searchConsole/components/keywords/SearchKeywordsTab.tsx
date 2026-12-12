import type { SearchType } from "@/shared/types";
import { TrackedKeywords } from "./TrackedKeywords";
import { CompetingPages } from "./CompetingPages";
import classes from "./keywords.module.css";

export function SearchKeywordsTab(props: {
  workspaceId: string;
  siteId: string;
  days: number;
  type: SearchType;
  onOpenQuery: (query: string) => void;
}) {
  return (
    <div className={classes.root}>
      <TrackedKeywords {...props} />
      <CompetingPages {...props} />
    </div>
  );
}
