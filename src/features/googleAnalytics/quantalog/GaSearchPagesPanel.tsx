import { useMemo } from "react";
import { Search } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { reportKeyOf, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPanelState } from "@/features/googleAnalytics/board/panels/GaPanelState";
import { GaDataTable } from "@/features/googleAnalytics/board/panels/GaDataTable";
import { joinSearch, sessionsBy } from "@/features/googleAnalytics/quantalog/gaJoin";
import { pagePathOf } from "@/features/googleAnalytics/quantalog/gaLeadChannel";
import { countText, positionText } from "@/features/googleAnalytics/quantalog/gaJoinFormat";
import { searchQuestion } from "@/features/googleAnalytics/quantalog/gaOrbitQuestions";
import { useGaSearchPages } from "@/features/googleAnalytics/quantalog/useGaSearchPages";
import { GaJoinedFoot } from "@/features/googleAnalytics/quantalog/GaJoinedFoot";
import type { SearchSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import panelClasses from "@/features/googleAnalytics/board/panels/gaPanels.module.css";
import classes from "@/features/googleAnalytics/quantalog/gaJoined.module.css";

const SEARCH_FAILURE = { kind: "error" as const, message: "Search Console data couldn't be loaded. Try again in a moment." };

function setupCopy(search: SearchSource): { title: string; text: string } | null {
  switch (search.kind) {
    case "not-configured":
      return { title: "Search Console isn't set up", text: "Search Console isn't available on this Quantalog server yet." };
    case "no-site":
      return { title: "Add your website first", text: "Search Console data is matched to a website in this workspace." };
    case "connect":
      return { title: "Connect Search Console", text: "Connect it to see Google clicks, impressions and position beside your GA4 sessions." };
    case "reconnect":
      return { title: "Search Console needs reconnecting", text: search.message };
    case "link":
      return { title: `Link ${search.siteName} to Search Console`, text: "Pick its Search Console property to match pages." };
    case "error":
      return { title: "Search Console isn't available right now", text: "Try again in a moment." };
    default:
      return null;
  }
}

export function GaSearchPagesPanel({ item, top }: { item: GaCatalogItem; top: number | null }) {
  const { source, reports, filterBy } = useGaBoard();
  const search = useGaSearchPages(source);
  const report = reports.data?.reports[reportKeyOf(item)];
  const sessions = useMemo(() => sessionsBy(report, pagePathOf), [report]);
  const rows = useMemo(() => (search.data ? joinSearch(sessions, search.data.rows, top ?? 10) : []), [search.data, sessions, top]);
  const setup = setupCopy(search.search);
  const onPick = filterBy ? (key: string) => filterBy("landingPage", key) : undefined;
  const site = search.search.kind === "ready" ? search.search.siteName : "";

  if (setup) {
    return (
      <div className={panelClasses.center}>
        <EmptyState
          compact
          icon={Search}
          title={setup.title}
          description={setup.text}
          action={{ label: "Open Search Console", to: "/app/search-console" }}
        />
      </div>
    );
  }

  const retry = () => {
    reports.retry();
    search.retry();
  };

  return (
    <GaPanelState
      loading={(!report && reports.fetching) || search.loading}
      failure={report ? (search.failed ? SEARCH_FAILURE : null) : reports.failure}
      retry={retry}
      retrying={reports.fetching || search.fetching}
      empty={rows.length === 0}
      emptyTitle="No Google Search clicks yet"
      emptyText={`Search Console has no page data for the last ${search.days} days.`}
    >
      {() => (
        <div className={classes.body}>
          <GaDataTable
            keyLabel={item.keyLabel}
            columns={[
              { id: "sessions", label: "GA4 sessions", format: countText },
              { id: "clicks", label: "Google clicks", format: countText },
              { id: "impressions", label: "Impressions", format: countText },
              { id: "position", label: "Position", format: positionText },
            ]}
            rows={rows.map((row) => ({
              key: row.key,
              label: row.key,
              values: [row.sessions, row.clicks, row.impressions, row.position ?? 0],
            }))}
            highlight="clicks"
            onPick={onPick}
          />
          <GaJoinedFoot
            note={`Sessions from GA4 for ${source.period}. Search data from Search Console${site ? ` for ${site}` : ""}, last ${search.days} days.`}
            question={searchQuestion(rows, search.days)}
          />
        </div>
      )}
    </GaPanelState>
  );
}
