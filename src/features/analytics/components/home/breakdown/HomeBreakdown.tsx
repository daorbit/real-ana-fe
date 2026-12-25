import { useState } from "react";
import { Tabs } from "@mantine/core";
import { PageRows } from "@/features/analytics/components/home/breakdown/PageRows";
import { SearchRows } from "@/features/analytics/components/home/breakdown/SearchRows";
import { SourceRows } from "@/features/analytics/components/home/breakdown/SourceRows";
import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { isGoogleOffered } from "@/features/analytics/lib/googleSource";
import type { HomeDay } from "@/shared/types";
import classes from "@/features/analytics/components/home/breakdown/breakdown.module.css";

type BreakdownTab = "pages" | "sources" | "searches";

const TODAY = "People today";
const LAST_WEEK = "Clicks in the last 7 days";

export function HomeBreakdown({ day, search }: { day: HomeDay; search: HomeSearch }) {
  const [tab, setTab] = useState<BreakdownTab>("pages");
  const offered = isGoogleOffered(search.source.kind);
  const shown = tab === "searches" && !offered ? "pages" : tab;

  return (
    <Tabs
      unstyled
      className={classes.section}
      value={shown}
      onChange={(next) => next && setTab(next as BreakdownTab)}
      keepMounted={false}
    >
      <Tabs.List className={classes.tabs} aria-label="Breakdown">
        <Tabs.Tab value="pages">Pages</Tabs.Tab>
        <Tabs.Tab value="sources">Sources</Tabs.Tab>
        {offered && <Tabs.Tab value="searches">Google searches</Tabs.Tab>}
        <span className={classes.caption}>{shown === "searches" ? LAST_WEEK : TODAY}</span>
      </Tabs.List>
      <Tabs.Panel value="pages" className={classes.body}>
        <PageRows pages={day.pages} />
      </Tabs.Panel>
      <Tabs.Panel value="sources" className={classes.body}>
        <SourceRows sources={day.sources} />
      </Tabs.Panel>
      {offered && (
        <Tabs.Panel value="searches" className={classes.body}>
          <SearchRows source={search.source} />
        </Tabs.Panel>
      )}
    </Tabs>
  );
}
