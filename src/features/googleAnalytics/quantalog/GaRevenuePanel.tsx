import { useMemo } from "react";
import { formatMoney } from "@/shared/lib/currency";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { reportKeyOf, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaDataTable } from "@/features/googleAnalytics/board/panels/GaDataTable";
import { joinRevenue, sessionsBy } from "@/features/googleAnalytics/quantalog/gaJoin";
import { leadChannelOf, pagePathOf } from "@/features/googleAnalytics/quantalog/gaLeadChannel";
import { countText, rateText, shareOf } from "@/features/googleAnalytics/quantalog/gaJoinFormat";
import { revenueQuestion } from "@/features/googleAnalytics/quantalog/gaOrbitQuestions";
import { useGaRevenue } from "@/features/googleAnalytics/quantalog/useGaRevenue";
import { GaJoinedFoot } from "@/features/googleAnalytics/quantalog/GaJoinedFoot";
import classes from "@/features/googleAnalytics/quantalog/gaJoined.module.css";

const REVENUE_FAILURE = { kind: "error" as const, message: "Lead and revenue data couldn't be loaded. Try again in a moment." };

function sourceNote(invoicingOn: boolean, filtered: boolean): string {
  const money = invoicingOn ? "form payments and paid invoices" : "form payments";
  const base = `Sessions from GA4. Leads from Lead capture, revenue from ${money}, credited to the visit that brought each lead.`;
  return filtered ? `${base} Board filters apply to GA4 sessions only.` : base;
}

export function GaRevenuePanel({ item, top }: { item: GaCatalogItem; top: number | null }) {
  const { source, reports, filterBy } = useGaBoard();
  const revenue = useGaRevenue(source);
  const byPage = item.joined === "revenuePages";
  const report = reports.data?.reports[reportKeyOf(item)];
  const sessions = useMemo(() => sessionsBy(report, byPage ? pagePathOf : leadChannelOf), [report, byPage]);
  const rows = useMemo(
    () => (revenue.data ? joinRevenue(sessions, byPage ? revenue.data.pages : revenue.data.channels, top ?? 10) : []),
    [revenue.data, sessions, byPage, top],
  );
  const currency = revenue.data?.currency ?? "INR";
  const onPick = byPage && filterBy ? (key: string) => filterBy("landingPage", key) : undefined;
  const retry = () => {
    reports.retry();
    revenue.retry();
  };

  return (
    <GaPanelState
      loading={(!report && reports.fetching) || revenue.loading}
      failure={report ? (revenue.failed ? REVENUE_FAILURE : null) : reports.failure}
      retry={retry}
      retrying={reports.fetching || revenue.fetching}
      empty={rows.length === 0}
      emptyTitle="No visits or leads yet"
      emptyText={`Nothing came in for ${source.period}. Leads show here once your Quantalog forms collect them.`}
    >
      {() => (
        <div className={classes.body}>
          <GaDataTable
            keyLabel={item.keyLabel}
            columns={[
              { id: "sessions", label: "Sessions", format: countText },
              { id: "leads", label: "Leads", format: countText },
              { id: "rate", label: "Visit to lead", format: rateText },
              { id: "customers", label: "Customers", format: countText },
              { id: "revenue", label: "Revenue", format: (value) => (value ? formatMoney(value, currency) : "–") },
            ]}
            rows={rows.map((row) => ({
              key: row.key,
              label: row.key,
              values: [row.sessions, row.leads, shareOf(row.leads, row.sessions), row.customers, row.revenue],
            }))}
            highlight="revenue"
            onPick={onPick}
          />
          <GaJoinedFoot
            note={sourceNote(Boolean(revenue.data?.invoicingOn), Boolean(source.filter))}
            question={revenueQuestion(rows, item.keyLabel, source.period, currency)}
          />
        </div>
      )}
    </GaPanelState>
  );
}
