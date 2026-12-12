import { useMemo } from "react";
import { useGetSearchCompetingQuery } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { demoSearchCompeting } from "@/features/demo/demoSearchKeywords";
import { compact } from "@/shared/lib";
import { errMessage } from "@/shared/lib/notify";
import { Bricks } from "@/shared/ui/Bricks";
import { ErrorState } from "@/shared/ui/ErrorState";
import type { SearchCompetingQuery, SearchType } from "@/shared/types";
import { renderPage } from "../../searchConsoleTabs";
import { useSearchEntitlements } from "../../useSearchEntitlements";
import { PositionChip, ShareBar } from "../SearchCells";
import { SearchCardHead } from "../SearchSectionHead";
import { SearchLockedFeature, SearchUpgradeNote } from "../SearchUpgradeNote";
import insights from "../insights.module.css";
import classes from "./keywords.module.css";

const PREVIEW = <Bricks rows={[{ height: 64 }, { height: 64 }]} />;

function CompetingItem({ row, onOpenQuery }: { row: SearchCompetingQuery; onOpenQuery: (query: string) => void }) {
  return (
    <div className={classes.competingItem}>
      <div className={classes.competingHead}>
        <button type="button" className={classes.queryButton} onClick={() => onOpenQuery(row.query)}>
          {row.query}
        </button>
        <span className={classes.competingMeta}>
          {row.pages.length} pages · {compact(row.impressions)} impressions
        </span>
      </div>
      {row.pages.map((page) => (
        <div key={page.page} className={classes.competingPage}>
          <span className={classes.page}>{renderPage({ key: page.page })}</span>
          <span className={classes.competingShare}>
            <ShareBar value={page.share} max={1} label={`${Math.round(page.share * 100)}%`} compact />
          </span>
          <PositionChip position={page.position} />
          <span className={classes.num}>{compact(page.clicks)} clicks</span>
        </div>
      ))}
    </div>
  );
}

export function CompetingPages({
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
  const ent = useSearchEntitlements();
  const locked = ent.insights === "none";
  const { demo } = useDemo();
  const real = useGetSearchCompetingQuery({ workspaceId, siteId, days, type }, { skip: locked || demo });
  const sample = useMemo(() => (demo && !locked ? demoSearchCompeting(days) : null), [demo, locked, days]);
  const data = sample ?? real.currentData;
  const description =
    "Searches where two or more of your pages show up. Google splits the clicks between them, so pick one page to rank and link the others to it.";

  if (locked) {
    return (
      <SearchLockedFeature
        title="Find pages competing for the same search"
        description="See searches where your own pages split Google's clicks, and which page to keep. Included from the Starter plan."
        preview={PREVIEW}
      />
    );
  }

  return (
    <section className={insights.panel}>
      <SearchCardHead title="Competing pages" description={description} />
      {!data && real.isFetching ? (
        PREVIEW
      ) : real.error && !data ? (
        <ErrorState
          compact
          title="Couldn't load from Google"
          description={errMessage(real.error, "Competing pages could not be loaded.")}
          onRetry={real.refetch}
          retrying={real.isFetching}
        />
      ) : data && data.rows.length === 0 ? (
        <div className={classes.empty}>
          <span className={classes.emptyTitle}>No competing pages</span>
          <span className={classes.emptyBody}>Each search sends people to one of your pages. Nothing to fix here.</span>
        </div>
      ) : data ? (
        <>
          {data.limited && (
            <SearchUpgradeNote>
              The {ent.planName} plan shows the top {data.rows.length} of {data.total}. Upgrade to Pro to see them all.
            </SearchUpgradeNote>
          )}
          <div className={classes.competing}>
            {data.rows.map((row) => (
              <CompetingItem key={row.query} row={row} onOpenQuery={onOpenQuery} />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
