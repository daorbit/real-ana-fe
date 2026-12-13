import { useState, type ReactNode } from "react";
import { Text } from "@mantine/core";
import dayjs from "dayjs";
import type { SearchPerformance } from "@/shared/types";
import { pagePath, type MetricKey } from "../searchMetrics";
import { SearchMetricTiles, toggleMetric } from "./SearchMetricTiles";
import type { ExplainProps } from "../useSearchOrbitExplain";
import { SearchPerformanceChart } from "./SearchPerformanceChart";
import { MetricLegend } from "./MetricLegend";
import { SearchTopTable } from "./SearchTopTable";
import { SearchCardHead } from "./SearchSectionHead";
import classes from "./searchConsole.module.css";

export function SearchOverviewTab({
  data,
  onViewQueries,
  onViewPages,
  onOpenQuery,
  onOpenPage,
  explain,
  hasQueries = true,
  hourly,
  branded,
}: {
  data: SearchPerformance;
  hasQueries?: boolean;
  hourly?: ReactNode;
  branded?: ReactNode;
  onViewQueries: () => void;
  onViewPages: () => void;
  onOpenQuery: (query: string) => void;
  onOpenPage: (url: string) => void;
  explain?: (key: MetricKey) => ExplainProps;
}) {
  const [selected, setSelected] = useState<MetricKey[]>(["clicks", "impressions"]);

  return (
    <div className={classes.section}>
      <SearchMetricTiles
        explain={explain}
        totals={data.totals}
        previous={data.previous}
        daily={data.daily}
        selected={selected}
        onToggle={(key) => setSelected((s) => toggleMetric(s, key))}
      />

      <section className={classes.card}>
        <SearchCardHead
          title="Performance over time"
          description={
            <>
              {dayjs(data.startDate).format("MMM D")} – {dayjs(data.endDate).format("MMM D, YYYY")} · Tap a card
              above to show or hide it. The last 2–3 days can still rise.
            </>
          }
          right={<MetricLegend selected={selected} />}
        />
        {data.daily.length ? (
          <SearchPerformanceChart daily={data.daily} selected={selected} />
        ) : (
          <Text size="sm" c="dimmed">
            No search data for this period yet. New properties take a few days to fill in.
          </Text>
        )}
      </section>

      {hourly}

      {branded}

      <div className={classes.tables} data-single={!hasQueries || undefined}>
        {hasQueries && (
          <SearchTopTable
            title="Top queries"
            description="What people searched before seeing your site."
            labelHeader="Query"
            rows={data.queries.map((q) => ({ ...q, key: q.query, label: q.query }))}
            emptyText="No queries recorded for this period."
            onViewAll={onViewQueries}
            onOpenRow={(row) => onOpenQuery(row.key)}
          />
        )}
        <SearchTopTable
          title="Top pages"
          description="Your pages that appeared in Google results."
          labelHeader="Page"
          rows={data.pages.map((p) => ({ ...p, key: p.page, label: pagePath(p.page) }))}
          emptyText="No pages recorded for this period."
          onViewAll={onViewPages}
          onOpenRow={(row) => onOpenPage(row.key)}
        />
      </div>
    </div>
  );
}
