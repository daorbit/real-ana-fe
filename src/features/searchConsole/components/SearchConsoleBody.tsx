import { useMemo, useState } from "react";
import { useGetSearchPerformanceQuery } from "@/app/store";
import { errMessage } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { PageTabs } from "@/shared/ui/PageTabs";
import { pageTabId, pageTabPanelId } from "@/shared/ui/pageTabIds";
import { SearchTabSubbar } from "./SearchTabSubbar";
import { SearchSummaryLine } from "./SearchSummaryLine";
import { useDemo } from "@/features/demo/context";
import { demoSearchPerformance } from "@/features/demo/demoSearchConsole";
import type { SearchType } from "@/shared/types";
import {
  SEARCH_CONSOLE_TABS,
  appearanceText,
  countryText,
  pageText,
  queryText,
  renderCountry,
  renderPage,
  renderQuery,
  tabHasFilters,
  tabHasOwnSubbar,
} from "../searchConsoleTabs";
import { useOpenSearchPage } from "../useOpenSearchPage";
import type { SearchConsoleLink } from "./SearchConsoleGate";
import { SearchConsoleToolbar } from "./SearchConsoleToolbar";
import { SearchPageHeader } from "./SearchPageHeader";
import { PageFinder } from "./PageFinder";
import { SearchQuerySheet } from "./SearchQuerySheet";
import { askAboutQueryPrompt } from "../searchOrbitPrompts";
import { SearchOverviewTab } from "./SearchOverviewTab";
import { SearchBreakdownTab } from "./SearchBreakdownTab";
import { SearchDevicesTab } from "./SearchDevicesTab";
import { SearchInsightsTab } from "./SearchInsightsTab";
import { SearchKeywordsTab } from "./keywords/SearchKeywordsTab";
import { SearchSitemapsTab } from "./SearchSitemapsTab";
import { SearchHourlyCard } from "./SearchHourlyCard";
import { SearchBrandedCard, type BrandValue } from "./SearchBrandedCard";
import { SearchFilterBar } from "./filters/SearchFilterBar";
import { SearchIndexingTab } from "./indexing/SearchIndexingTab";
import { SearchVitalsTab } from "./vitals/SearchVitalsTab";
import { typeHasQueries } from "../searchMetrics";
import { SearchOrbitPanel } from "./SearchOrbitPanel";
import { useOrbitOptional } from "@/features/orbit/components/OrbitProvider";
import { useSearchOrbitExplain } from "../useSearchOrbitExplain";
import { useSearchOrbitChat } from "../useSearchOrbitChat";
import { useSearchEntitlements } from "../useSearchEntitlements";
import { useSearchFilters } from "../useSearchFilters";
import { useSearchViewParams } from "../useSearchViewParams";
import classes from "./searchConsole.module.css";
import { OverviewSkeleton } from "./SearchSkeletons";

export function SearchConsoleBody({
  workspaceId,
  siteId,
  link,
}: {
  workspaceId: string;
  siteId: string;
  link: SearchConsoleLink;
}) {
  const { maxDays } = useSearchEntitlements();
  const view = useSearchViewParams(maxDays);
  const { days, setDays, type, query, setQuery, setTab: onTabChange } = view;
  const hasQueries = typeHasQueries(type);
  const tabs = SEARCH_CONSOLE_TABS.filter((t) => hasQueries || (t.id !== "queries" && t.id !== "keywords"));
  const tabDef = tabs.find((t) => t.id === view.tab) ?? tabs[0];
  const tab = tabDef.id;
  const filterState = useSearchFilters(type);
  const filters = filterState.request;
  const openPage = useOpenSearchPage(workspaceId, siteId, days, type);
  const orbitAvailable = Boolean(useOrbitOptional()?.chat.available);
  const [orbitOpen, setOrbitOpen] = useState(false);
  const explain = useSearchOrbitExplain({ workspaceId, siteId, days, type });
  const orbitChat = useSearchOrbitChat({ workspaceId, siteId, days, type });

  const realOverview = useGetSearchPerformanceQuery(
    { workspaceId, siteId, days, type, filters },
    { skip: tab !== "overview" },
  );

  const { demo } = useDemo();
  const demoOverview = useMemo(() => (demo ? demoSearchPerformance(days, type) : null), [demo, days, type]);
  const overview = demoOverview
    ? { data: demoOverview, isFetching: false, error: undefined }
    : { ...realOverview, data: realOverview.currentData };

  const shared = { workspaceId, siteId, days, type, filters };
  const filterBar = tabHasFilters(tab) && !demo ? <SearchFilterBar state={filterState} type={type} /> : undefined;

  const askAboutQuery = (text: string) => {
    setQuery(null);
    setOrbitOpen(true);
    orbitChat.send(askAboutQueryPrompt(text));
  };

  const openBrand = (value: BrandValue) => {
    filterState.add({ dimension: "brandedClassification", operator: "equals", expression: value });
    onTabChange("queries");
  };

  const openAppearance = (value: string) => {
    filterState.add({ dimension: "searchAppearance", operator: "equals", expression: value });
    onTabChange("pages");
  };

  const changeType = (next: SearchType) =>
    view.setType(next, !typeHasQueries(next) && (tab === "queries" || tab === "keywords") ? "overview" : undefined);

  return (
    <>
      <SearchPageHeader />

      <SearchConsoleToolbar
        finder={
          <PageFinder
            workspaceId={workspaceId}
            siteId={siteId}
            propertyUrl={link.propertyUrl}
            days={days}
            type={type}
            onOpen={openPage}
          />
        }
        workspaceId={workspaceId}
        siteId={siteId}
        days={days}
        onDaysChange={setDays}
        type={type}
        onTypeChange={changeType}
        link={link}
        busy={overview.isFetching}
        fetchedAt={overview.data?.fetchedAt}
      />

      <PageTabs
        items={tabs.map((t) => ({ id: t.id, label: t.label, icon: t.icon }))}
        active={tab}
        onChange={onTabChange}
        label="Search visibility reports"
        idPrefix="search"
      />

      <div className={classes.page}>
        {!tabHasOwnSubbar(tab) && (
          <SearchTabSubbar
            intro={tabDef.intro}
            summary={tab === "overview" && overview.data ? <SearchSummaryLine data={overview.data} /> : undefined}
            aside={filterBar}
          />
        )}

        <div
          role="tabpanel"
          id={pageTabPanelId("search", tab)}
          aria-labelledby={pageTabId("search", tab)}
          className={classes.panel}
        >
          {tab === "overview" &&
            (overview.error && !overview.data && !overview.isFetching ? (
              <ErrorState
                compact
                title="Couldn't load from Google"
                description={errMessage(overview.error, "Search visibility data could not be loaded.")}
                onRetry={realOverview.refetch}
                retrying={realOverview.isFetching}
              />
            ) : overview.data ? (
              <SearchOverviewTab
                data={overview.data}
                hasQueries={hasQueries}
                hourly={<SearchHourlyCard workspaceId={workspaceId} siteId={siteId} type={type} filters={filters} />}
                branded={
                  overview.data.branded && (
                    <SearchBrandedCard split={overview.data.branded} onOpen={demo ? undefined : openBrand} />
                  )
                }
                onViewQueries={() => onTabChange("queries")}
                onViewPages={() => onTabChange("pages")}
                onOpenQuery={setQuery}
                onOpenPage={openPage}
                explain={filters ? undefined : explain}
              />
            ) : (
              <OverviewSkeleton />
            ))}

          {tab === "insights" && (
            <SearchInsightsTab {...shared} filterBar={filterBar} onOpenQuery={setQuery} onOpenPage={openPage} />
          )}

          {tab === "keywords" && hasQueries && (
            <SearchKeywordsTab workspaceId={workspaceId} siteId={siteId} days={days} type={type} onOpenQuery={setQuery} />
          )}

          {tab === "queries" && hasQueries && (
            <SearchBreakdownTab
              {...shared}
              dimension="query"
              title="Queries"
              description="Tap a query for its trend and the pages ranking for it."
              labelHeader="Query"
              renderLabel={renderQuery}
              searchLabel={queryText}
              onOpenRow={(row) => setQuery(row.key)}
            />
          )}

          {tab === "pages" && (
            <SearchBreakdownTab
              {...shared}
              dimension="page"
              title="Pages"
              description="Tap a page for its queries and index status."
              labelHeader="Page"
              renderLabel={renderPage}
              searchLabel={pageText}
              onOpenRow={(row) => openPage(row.key)}
            />
          )}

          {tab === "countries" && (
            <SearchBreakdownTab
              {...shared}
              dimension="country"
              title="Countries"
              description="Clicks and rankings by the searcher's country."
              labelHeader="Country"
              renderLabel={renderCountry}
              searchLabel={countryText}
            />
          )}

          {tab === "devices" && <SearchDevicesTab {...shared} />}

          {tab === "appearance" && (
            <SearchBreakdownTab
              {...shared}
              dimension="searchAppearance"
              title="Search appearance"
              description={
                demo
                  ? "Plain blue links aren't listed; Google only reports special result types."
                  : "Tap a result type to see the pages behind it. Plain blue links aren't listed."
              }
              labelHeader="Result type"
              renderLabel={appearanceText}
              searchLabel={appearanceText}
              onOpenRow={demo ? undefined : (row) => openAppearance(row.key)}
            />
          )}

          {tab === "vitals" && <SearchVitalsTab workspaceId={workspaceId} siteId={siteId} onOpenPage={openPage} />}

          {tab === "indexing" && (
            <SearchIndexingTab
              workspaceId={workspaceId}
              siteId={siteId}
              propertyUrl={link.propertyUrl}
              onOpenPage={openPage}
            />
          )}

          {tab === "sitemaps" && (
            <SearchSitemapsTab workspaceId={workspaceId} siteId={siteId} propertyUrl={link.propertyUrl} />
          )}
        </div>

        {orbitAvailable && (
          <SearchOrbitPanel
            opened={orbitOpen}
            onClose={() => setOrbitOpen(false)}
            chat={orbitChat}
            days={days}
            propertyUrl={link.propertyUrl}
          />
        )}

        <SearchQuerySheet
          {...shared}
          query={query}
          onClose={() => setQuery(null)}
          onOpenPage={(url) => {
            setQuery(null);
            openPage(url);
          }}
          onAskOrbit={orbitAvailable ? askAboutQuery : undefined}
        />
      </div>
    </>
  );
}
