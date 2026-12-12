import { ErrorState } from "@/shared/ui/ErrorState";
import { Bricks } from "@/shared/ui/Bricks";
import { errMessage } from "@/shared/lib/notify";
import type { SearchType } from "@/shared/types";
import { useTrackedKeywords } from "../../useTrackedKeywords";
import { SearchCardHead } from "../SearchSectionHead";
import { KeywordAddForm } from "./KeywordAddForm";
import { TrackedKeywordRow } from "./TrackedKeywordRow";
import insights from "../insights.module.css";
import classes from "./keywords.module.css";

export function TrackedKeywords({
  workspaceId,
  siteId,
  days,
  type,
  onOpenQuery,
}: {
  workspaceId: string;
  siteId: string;
  days: number;
  type: SearchType;
  onOpenQuery: (query: string) => void;
}) {
  const tracked = useTrackedKeywords({ workspaceId, siteId, days, type });
  const { data } = tracked;
  const count = data?.keywords.length ?? 0;
  const limit = data?.limit ?? 0;

  return (
    <section className={insights.panel}>
      <SearchCardHead
        title="Tracked keywords"
        description={
          data
            ? `${count} of ${limit} tracked. Position is Google's average over the last ${days} days; the line shows each day.`
            : "Pin the searches you want to rank for and watch their Google position every day."
        }
        right={
          tracked.canEdit &&
          data && <KeywordAddForm count={count} limit={limit} saving={tracked.saving} onAdd={tracked.add} />
        }
      />

      {tracked.isLoading ? (
        <Bricks rows={[{ height: 44 }, { height: 44 }, { height: 44 }]} />
      ) : tracked.error && !data ? (
        <ErrorState
          compact
          title="Couldn't load from Google"
          description={errMessage(tracked.error, "Tracked keywords could not be loaded.")}
          onRetry={tracked.refetch}
          retrying={tracked.retrying}
        />
      ) : data && count === 0 ? (
        <div className={classes.empty}>
          <span className={classes.emptyTitle}>No keywords tracked yet</span>
          <span className={classes.emptyBody}>
            Add a search you want to rank for, like your product name or a service you sell.
          </span>
        </div>
      ) : data ? (
        <div className={classes.table}>
          <div className={classes.head} aria-hidden>
            <span>Keyword</span>
            <span>Position</span>
            <span>Change</span>
            <span>Last {data.dailyDays} days</span>
            <span>Clicks</span>
            <span>Ranking page</span>
            <span />
          </div>
          {data.keywords.map((keyword) => (
            <TrackedKeywordRow
              key={keyword.query}
              keyword={keyword}
              dailyDays={data.dailyDays}
              canEdit={tracked.canEdit}
              onOpen={onOpenQuery}
              onRemove={tracked.remove}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
