import { useMemo } from "react";
import { useUrlParams } from "@/shared/lib/useUrlParams";
import { useGetSearchIndexingQuery } from "@/app/store";
import { errMessage } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { useDemo } from "@/features/demo/context";
import { demoSearchIndexing } from "@/features/demo/demoSearchIndexing";
import { INDEX_FILTERS, indexCounts, indexReasons, richResultGroups, type IndexFilter } from "../../indexing";
import { useSearchEntitlements } from "../../useSearchEntitlements";
import { IndexingSkeleton } from "../SearchSkeletons";
import { SearchLockedFeature } from "../SearchUpgradeNote";
import { usePermissions } from "@/features/workspace/context";
import { tabIntro } from "../../searchConsoleTabs";
import { SearchTabSubbar } from "../SearchTabSubbar";
import { IndexSummary } from "./IndexSummary";
import { IndexCheckButton } from "./IndexCheckButton";
import { IndexTiles } from "./IndexTiles";
import { IndexReasonsTable } from "./IndexReasonsTable";
import { IndexPagesTable } from "./IndexPagesTable";
import { IndexRichResults } from "./IndexRichResults";
import classes from "../searchConsole.module.css";

export function SearchIndexingTab({
  workspaceId,
  siteId,
  propertyUrl,
  onOpenPage,
}: {
  workspaceId: string;
  siteId: string;
  propertyUrl: string;
  onOpenPage: (url: string) => void;
}) {
  const ent = useSearchEntitlements();
  const { canEdit } = usePermissions();
  const { demo } = useDemo();
  const locked = !demo && !ent.canInspect && ent.inspectionQuota === 0;
  const { params, patch } = useUrlParams();
  const rawStatus = params.get("status") as IndexFilter | null;
  const filter: IndexFilter = rawStatus && INDEX_FILTERS.includes(rawStatus) ? rawStatus : "all";
  const reason = params.get("reason");
  const setReason = (next: string | null) => patch({ reason: next });

  const real = useGetSearchIndexingQuery({ workspaceId, siteId }, { skip: demo || locked });
  const sample = useMemo(() => (demo ? demoSearchIndexing() : null), [demo]);
  const data = sample ?? real.currentData;

  const intro = tabIntro("indexing");

  if (locked) {
    return (
      <div className={classes.section}>
        <SearchTabSubbar intro={intro} />
        <SearchLockedFeature
          title="See which pages Google left out"
          description="Check your sitemap and top pages with Google, grouped by the reason each one isn't indexed. Included from the Starter plan."
          preview={<IndexingSkeleton />}
        />
      </div>
    );
  }

  if (!data) {
    return (
      <div className={classes.section}>
        <SearchTabSubbar intro={intro} />
        {real.error && !real.isFetching ? (
          <ErrorState
            compact
            title="Couldn't load indexing"
            description={errMessage(real.error, "Your pages could not be loaded.")}
            onRetry={real.refetch}
            retrying={real.isFetching}
          />
        ) : (
          <IndexingSkeleton />
        )}
      </div>
    );
  }

  const counts = indexCounts(data.pages);
  const changeFilter = (next: IndexFilter) => patch({ status: next === "all" ? null : next, reason: null });
  const openReason = (next: string) => patch({ status: null, reason: reason === next ? null : next });

  return (
    <div className={classes.section}>
      <SearchTabSubbar
        intro={intro}
        summary={<IndexSummary propertyUrl={propertyUrl} counts={counts} sitemapPages={data.sitemapPages} />}
        aside={canEdit && counts.all > 0 ? <IndexCheckButton workspaceId={workspaceId} siteId={siteId} /> : undefined}
      />
      <IndexTiles counts={counts} onPick={changeFilter} />
      <IndexReasonsTable reasons={indexReasons(data.pages)} active={reason} onOpen={openReason} />
      <IndexPagesTable
        pages={data.pages}
        days={data.days}
        counts={counts}
        filter={filter}
        reason={reason}
        onFilterChange={changeFilter}
        onClearReason={() => setReason(null)}
        onOpenPage={onOpenPage}
      />
      <IndexRichResults groups={richResultGroups(data.pages)} />
    </div>
  );
}
