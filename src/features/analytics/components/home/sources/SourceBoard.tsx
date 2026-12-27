import { Suspense, useState } from "react";
import { Select } from "@mantine/core";
import { GaWidget, SearchWidget } from "@/features/analytics/components/widgets/lazyWidgets";
import { ALL_SITES } from "@/features/analytics/lib/siteScope";
import type { SourceStatus } from "@/features/connectData/hooks/useSourceStatus";
import { useSearchEntitlements } from "@/features/searchConsole/useSearchEntitlements";
import { SearchWidgetsProvider } from "@/features/searchConsole/widgets/SearchWidgetsProvider";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { Brick } from "@/shared/ui/Bricks";
import { PageHeader } from "@/shared/ui/Page";
import type { Site } from "@/shared/types";
import { AddSourceRow } from "./AddSourceRow";
import type { BoardLayout, SourceWidgetId } from "./boardLayout";
import classes from "./sourceHome.module.css";

const RANGES = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

const KPI_HEIGHT = 158;
const CARD_HEIGHT = 360;

type Props = {
  title: string;
  workspaceId: string;
  sites: Site[];
  status: SourceStatus;
  layout: BoardLayout;
};

export function SourceBoard({ title, workspaceId, sites, status, layout }: Props) {
  const [range, setRange] = useState("30d");
  const { maxDays } = useSearchEntitlements();
  const hasRanges = status.showsGa || maxDays > 7;

  const widgets = (ids: SourceWidgetId[], height: number) =>
    ids.map((id) => (
      <Suspense key={id} fallback={<Brick height={height} />}>
        {id.startsWith("ga") ? (
          <GaWidget id={id} workspaceId={workspaceId} range={range} />
        ) : (
          <SearchWidget id={id} workspaceId={workspaceId} sites={sites} siteScope={ALL_SITES} range={range} />
        )}
      </Suspense>
    ));

  return (
    <SearchWidgetsProvider>
      <PageHeader
        title={title}
        docsPath={DOCS_SLUGS.overview}
        tight
        actions={
          hasRanges && (
            <Select
              aria-label="Date range"
              className={classes.range}
              data={RANGES}
              value={range}
              allowDeselect={false}
              onChange={(next) => next && setRange(next)}
            />
          )
        }
      />
      <div className={classes.board}>
        <div className={classes.kpis}>{widgets(layout.kpis, KPI_HEIGHT)}</div>
        <div className={classes.lead}>{widgets(layout.lead, CARD_HEIGHT)}</div>
        <div className={classes.more}>{widgets(layout.more, CARD_HEIGHT)}</div>
        <AddSourceRow status={status} />
      </div>
    </SearchWidgetsProvider>
  );
}
