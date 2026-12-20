import { useState } from "react";
import { SecurityGroup } from "./SecurityGroup";
import { useAccountActivity } from "@/features/audit/hooks/useAccountActivity";
import { AccountActivityList } from "@/features/audit/components/AccountActivityList";
import { AuditRowsSkeleton } from "@/features/audit/components/AuditSkeleton";
import { ErrorState } from "@/shared/ui/ErrorState";
import classes from "./Security.module.css";

const PREVIEW_COUNT = 5;

export function AccountActivityPanel() {
  const { items, hasMore, loading, loadingMore, failed, loadMore, retry } = useAccountActivity();
  const [expanded, setExpanded] = useState(false);
  const collapsed = !expanded && items.length > PREVIEW_COUNT;

  return (
    <SecurityGroup label="Recent activity">
      <div className={classes.activity}>
        {loading ? (
          <AuditRowsSkeleton rows={3} />
        ) : failed ? (
          <ErrorState compact title="Couldn't load your activity" onRetry={retry} />
        ) : (
          <AccountActivityList
            items={collapsed ? items.slice(0, PREVIEW_COUNT) : items}
            hasMore={collapsed || hasMore}
            loadingMore={loadingMore}
            onLoadMore={collapsed ? () => setExpanded(true) : loadMore}
          />
        )}
      </div>
    </SecurityGroup>
  );
}
