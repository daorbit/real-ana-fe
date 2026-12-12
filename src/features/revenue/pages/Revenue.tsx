import { useMemo, useState } from "react";
import { SegmentedControl } from "@mantine/core";
import { Coins } from "lucide-react";
import { skipToken } from "@reduxjs/toolkit/query";
import { AppShell } from "@/app/AppShell";
import { ErrorState } from "@/shared/ui/ErrorState";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/Page";
import { PageTabs } from "@/shared/ui/PageTabs";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { useTitle } from "@/shared/lib/useTitle";
import { useDemo } from "@/features/demo/context";
import { demoRevenue } from "@/features/demo/demoRevenue";
import { useWorkspace } from "@/features/workspace/context";
import { useGetWorkspaceRevenueQuery } from "../api";
import { DIMENSION_TABS, RANGE_OPTIONS, isRevenueDays } from "../lib/revenueLabels";
import { RevenueTotals } from "../components/RevenueTotals";
import { RevenueTable } from "../components/RevenueTable";
import { RevenueSkeleton } from "../components/RevenueSkeleton";
import { RevenueNotes } from "../components/RevenueNotes";
import type { RevenueDays, RevenueDimension } from "../types";
import classes from "../components/Revenue.module.css";

export default function Revenue() {
  useTitle("Revenue");
  const { demo } = useDemo();
  const { active } = useWorkspace();
  const [days, setDays] = useState<RevenueDays>(30);
  const [dimension, setDimension] = useState<RevenueDimension>("channels");
  const workspaceId = demo ? undefined : active?._id;
  const query = useGetWorkspaceRevenueQuery(workspaceId ? { workspaceId, days } : skipToken);
  const sample = useMemo(() => (demo ? demoRevenue(days) : null), [demo, days]);
  const data = sample ?? query.currentData;
  const tab = DIMENSION_TABS.find((item) => item.id === dimension) ?? DIMENSION_TABS[0];
  const empty = data && !data.totals.leads && !data.totals.revenue;

  return (
    <AppShell>
      <PageHeader
        title="Revenue"
        description="Follow the money back to the visit and the lead that brought it."
        docsPath={DOCS_SLUGS.leadCapture}
        actions={
          <SegmentedControl
            aria-label="Period"
            data={RANGE_OPTIONS}
            value={String(days)}
            onChange={(value) => isRevenueDays(value) && setDays(Number(value) as RevenueDays)}
          />
        }
      />

      {!data && query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : !data ? (
        <RevenueSkeleton />
      ) : empty ? (
        <EmptyState
          icon={Coins}
          title="No leads or payments in this period"
          description="Revenue shows here once your forms collect leads, take payments, or a lead's email gets a paid invoice."
          action={{ label: "Open Lead capture", to: "/app/lead-capture" }}
        />
      ) : (
        <div className={classes.page}>
          <RevenueTotals totals={data.totals} currency={data.currency} invoicingOn={data.invoicingOn} />
          <section className={classes.section} aria-label="Revenue by source">
            <PageTabs
              items={DIMENSION_TABS.map(({ id, label }) => ({ id, label }))}
              active={dimension}
              onChange={setDimension}
              label="Group revenue by"
              idPrefix="revenue"
              sticky={false}
            />
            <RevenueTable rows={data[dimension]} column={tab.column} currency={data.currency} />
          </section>
          <RevenueNotes data={data} />
        </div>
      )}
    </AppShell>
  );
}
