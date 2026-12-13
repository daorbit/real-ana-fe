import { useMemo, type ReactNode } from "react";
import { tabIntro } from "../searchConsoleTabs";
import { SearchTabSubbar } from "./SearchTabSubbar";
import { useGetSearchInsightsQuery } from "@/app/store";
import { errMessage } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { useDemo } from "@/features/demo/context";
import { demoSearchInsights } from "@/features/demo/demoSearchConsole";
import type { SearchFilter, SearchType } from "@/shared/types";
import { buildActions } from "../insightActions";
import { InsightsSummary } from "./InsightsSummary";
import { InsightActionList } from "./InsightActionList";
import { InsightMovers } from "./InsightMovers";
import { InsightPositionBands } from "./InsightPositionBands";
import { InsightQuestions } from "./InsightQuestions";
import { InsightsSkeleton } from "./SearchSkeletons";
import { SearchLockedFeature, SearchUpgradeNote } from "./SearchUpgradeNote";
import { useSearchEntitlements } from "../useSearchEntitlements";
import classes from "./insights.module.css";

export function SearchInsightsTab({
  workspaceId,
  siteId,
  days,
  type,
  filters,
  onOpenQuery,
  onOpenPage,
  filterBar,
}: {
  filterBar?: ReactNode;
  workspaceId: string;
  siteId: string;
  days: number;
  type: SearchType;
  filters?: SearchFilter[];
  onOpenQuery: (query: string) => void;
  onOpenPage: (url: string) => void;
}) {
  const ent = useSearchEntitlements();
  const locked = ent.insights === "none";
  const real = useGetSearchInsightsQuery(
    { workspaceId, siteId, days, type, filters },
    { skip: locked },
  );

  const { demo } = useDemo();
  const sample = useMemo(() => (demo && !locked ? demoSearchInsights(days) : null), [demo, locked, days]);
  const data = sample ?? real.currentData;
  const isLoading = !data && real.isFetching;
  const error = sample ? undefined : real.error;

  const intro = tabIntro("insights");

  if (locked) {
    return (
      <div className={classes.root}>
        <SearchTabSubbar intro={intro} />
        <SearchLockedFeature
          title="See what to fix first"
          description="Search insights turn your Google data into a ranked to-do list: quick wins close to page 1, pages losing clicks, and queries with weak click-through. Included from the Starter plan."
          preview={<InsightsSkeleton />}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className={classes.root}>
        <SearchTabSubbar intro={intro} aside={filterBar} />
        {isLoading ? (
          <InsightsSkeleton />
        ) : error ? (
          <ErrorState
            compact
            title="Couldn't load from Google"
            description={errMessage(error, "Insights could not be loaded.")}
            onRetry={real.refetch}
            retrying={real.isFetching}
          />
        ) : null}
      </div>
    );
  }

  const actions = buildActions(data);
  const open = (dimension: "query" | "page", key: string) =>
    dimension === "page" ? onOpenPage(key) : onOpenQuery(key);

  return (
    <div className={classes.root}>
      <SearchTabSubbar
        intro={intro}
        summary={
          <InsightsSummary actions={actions} days={days} queries={data.counts.queries} pages={data.counts.pages} />
        }
        aside={filterBar}
      />
      {data.limited && (
        <SearchUpgradeNote>
          The {ent.planName} plan shows the top 5 items in each insight. Upgrade to Pro to see every action and mover.
        </SearchUpgradeNote>
      )}
      <InsightPositionBands bands={data.positionBands} />
      <div className={classes.layout}>
        <InsightActionList actions={actions} onOpen={(a) => open(a.dimension, a.target)} />
        <div className={classes.side}>
          <InsightMovers data={data} onOpen={open} />
          <InsightQuestions rows={data.questionQueries} total={data.counts.questionQueries} onOpen={onOpenQuery} />
        </div>
      </div>
    </div>
  );
}
