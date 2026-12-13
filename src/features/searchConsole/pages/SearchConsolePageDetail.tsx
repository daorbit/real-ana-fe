import { useMemo, useState } from "react";
import { Stack, Text } from "@mantine/core";
import { FileSearch } from "lucide-react";
import { ErrorState } from "@/shared/ui/ErrorState";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useNavigate, useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import { AppShell } from "@/app/AppShell";
import { useGetSearchConsoleStatusQuery, useGetSearchDrilldownQuery } from "@/app/store";
import { errMessage } from "@/shared/lib/notify";
import { useTitle } from "@/shared/lib/useTitle";
import { useUrlParams } from "@/shared/lib/useUrlParams";
import { compact } from "@/shared/lib";
import { useDemo } from "@/features/demo/context";
import { demoSearchConsoleStatus, demoSearchDrilldown } from "@/features/demo/demoSearchConsole";
import type { SearchType } from "@/shared/types";
import { METRIC_BY_KEY, metricChange, pagePath, type MetricKey } from "../searchMetrics";
import { SearchMetricTile } from "../components/SearchMetricTile";
import { searchPageHref } from "../useOpenSearchPage";
import { PageDetailHeader } from "../components/PageDetailHeader";
import { SearchConsoleToolbar } from "../components/SearchConsoleToolbar";
import { SearchMetricTiles, toggleMetric } from "../components/SearchMetricTiles";
import { SearchPerformanceChart } from "../components/SearchPerformanceChart";
import { SearchTopTable } from "../components/SearchTopTable";
import { SearchCardHead } from "../components/SearchSectionHead";
import { SearchIndexStatusCard } from "../components/SearchIndexStatusCard";
import { SearchQuerySheet } from "../components/SearchQuerySheet";
import { askAboutQueryPrompt } from "../searchOrbitPrompts";
import { SearchOrbitPanel } from "../components/SearchOrbitPanel";
import { useOrbitOptional } from "@/features/orbit/components/OrbitProvider";
import { useSearchOrbitExplain } from "../useSearchOrbitExplain";
import { useSearchOrbitChat } from "../useSearchOrbitChat";
import { useSearchEntitlements } from "../useSearchEntitlements";
import {
  ChartCardSkeleton,
  IndexStatusSkeleton,
  StatTilesSkeleton,
  TableCardSkeleton,
} from "../components/SearchSkeletons";
import classes from "../components/pageDetail.module.css";
import cardClasses from "../components/searchConsole.module.css";

export default function SearchConsolePageDetail() {
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const pageUrl = search.get("url") ?? "";
  const workspaceId = search.get("workspaceId") ?? "";
  const siteId = search.get("siteId") ?? "";
  const { maxDays } = useSearchEntitlements();
  const days = Math.min(Number(search.get("days") ?? "28") || 28, maxDays);
  const type = (search.get("type") as SearchType | null) ?? "web";
  const [selected, setSelected] = useState<MetricKey[]>(["clicks", "impressions"]);
  const { patch } = useUrlParams();
  const query = search.get("q");
  const setQuery = (next: string | null) => patch({ q: next });
  const [orbitOpen, setOrbitOpen] = useState(false);
  const orbitAvailable = Boolean(useOrbitOptional()?.chat.available);
  const explain = useSearchOrbitExplain({ workspaceId, siteId, days, type, pageUrl });
  const orbitChat = useSearchOrbitChat({ workspaceId, siteId, days, type, pageUrl });

  useTitle(pageUrl ? `${pagePath(pageUrl)} · Search visibility` : "Search visibility");

  const ready = Boolean(workspaceId && siteId && pageUrl);
  const { data: realStatus } = useGetSearchConsoleStatusQuery(workspaceId, { skip: !workspaceId });
  const { demo } = useDemo();
  const demoStatus = useMemo(() => (demo ? demoSearchConsoleStatus(siteId) : null), [demo, siteId]);
  const status = demoStatus ?? realStatus;
  const propertyUrl = status?.links.find((l) => l.siteId === siteId)?.propertyUrl ?? "";

  const { data: realData, isFetching, error, refetch } = useGetSearchDrilldownQuery(
    { workspaceId, siteId, dimension: "page", value: pageUrl, days, type },
    { skip: !ready },
  );
  const demoData = useMemo(
    () => (demo && ready ? demoSearchDrilldown("page", pageUrl, days) : null),
    [demo, ready, pageUrl, days],
  );
  const data = demoData ?? realData;
  const loaded = data && data.value === pageUrl && (demoData || !isFetching) ? data : null;

  const openPage = (url: string) => navigate(searchPageHref({ workspaceId, siteId, days, type, url }));
  const setParam = (key: "days" | "type", value: string) =>
    setSearch(
      (prev) => {
        const out = new URLSearchParams(prev);
        out.set(key, value);
        return out;
      },
      { replace: true },
    );
  const setDays = (next: number) => setParam("days", String(next));
  const setType = (next: SearchType) => setParam("type", next);
  const link = propertyUrl ? { propertyUrl, googleEmail: status?.connection?.googleEmail ?? "" } : null;

  if (!ready) {
    return (
      <AppShell>
        <EmptyState
          icon={FileSearch}
          title="This page link is incomplete"
          description="Open a page from Search visibility to see its details."
          action={{ label: "Go to Search visibility", to: "/app/search-visibility?tab=pages" }}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Stack gap="lg">
        <PageDetailHeader
          workspaceId={workspaceId}
          siteId={siteId}
          propertyUrl={propertyUrl}
          pageUrl={pageUrl}
          days={days}
          type={type}
          onOpenPage={openPage}
        />

        {link && (
          <SearchConsoleToolbar
            workspaceId={workspaceId}
            siteId={siteId}
            days={days}
            onDaysChange={setDays}
            type={type}
            onTypeChange={setType}
            link={link}
            busy={isFetching}
            fetchedAt={loaded?.fetchedAt}
          />
        )}

        {error && !loaded ? (
          <ErrorState
            compact
            title="Couldn't load from Google"
            description={errMessage(error, "Could not load this page from Google.")}
            onRetry={refetch}
            retrying={isFetching}
          />
        ) : loaded ? (
          <SearchMetricTiles
            columns={5}
            explain={explain}
            totals={loaded.totals}
            previous={loaded.previous}
            daily={loaded.daily}
            selected={selected}
            onToggle={(key) => setSelected((s) => toggleMetric(s, key))}
          >
            {loaded.views && (
              <SearchMetricTile
                id="views"
                label="Page views"
                color="#bf5af2"
                value={compact(loaded.views.total)}
                change={metricChange(METRIC_BY_KEY.clicks, loaded.views.total, loaded.views.previous)}
                spark={loaded.views.daily}
                sparkKey="views"
                hint="Every visit to this page tracked by Quantalog in the same period, from all sources — not just Google."
              />
            )}
          </SearchMetricTiles>
        ) : (
          <StatTilesSkeleton columns={5} />
        )}

        <div className={classes.layout}>
          {loaded ? (
            <section className={cardClasses.card}>
              <SearchCardHead
                title="Performance over time"
                description={`Last ${days} days · updated ${dayjs(loaded.fetchedAt).format("MMM D, HH:mm")} · tap a card above to compare`}
              />
              {loaded.daily.length > 1 ? (
                <SearchPerformanceChart daily={loaded.daily} selected={selected} />
              ) : (
                <div className={classes.noData}>
                  <Text size="sm" c="dimmed">
                    This page had no Google search activity in this period.
                  </Text>
                </div>
              )}
            </section>
          ) : (
            !error && <ChartCardSkeleton />
          )}

          <aside className={classes.side}>
            {propertyUrl ? (
              <SearchIndexStatusCard workspaceId={workspaceId} siteId={siteId} propertyUrl={propertyUrl} url={pageUrl} />
            ) : (
              <IndexStatusSkeleton />
            )}
          </aside>
        </div>

        {loaded ? (
          <SearchTopTable
            title="Queries bringing people to this page"
            description="Tap a query to see its trend and the other pages ranking for it."
            labelHeader="Query"
            showCtr
            rows={loaded.related.map((r) => ({ ...r, label: r.key }))}
            emptyText="No queries recorded for this page in this period."
            onOpenRow={(row) => setQuery(row.key)}
          />
        ) : (
          !error && <TableCardSkeleton />
        )}
      </Stack>

      {orbitAvailable && (
        <SearchOrbitPanel
          opened={orbitOpen}
          onClose={() => setOrbitOpen(false)}
          chat={orbitChat}
          days={days}
          propertyUrl={propertyUrl}
          pageUrl={pageUrl}
        />
      )}

      <SearchQuerySheet
        query={query}
        onClose={() => setQuery(null)}
        onOpenPage={(url) => {
          setQuery(null);
          openPage(url);
        }}
        onAskOrbit={
          orbitAvailable
            ? (text) => {
                setQuery(null);
                setOrbitOpen(true);
                orbitChat.send(askAboutQueryPrompt(text));
              }
            : undefined
        }
        workspaceId={workspaceId}
        siteId={siteId}
        days={days}
        type={type}
      />
    </AppShell>
  );
}
