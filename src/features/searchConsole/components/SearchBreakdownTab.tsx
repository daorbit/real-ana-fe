import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Group, Loader, ScrollArea, Table, TextInput, UnstyledButton,
} from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { ArrowDown, ArrowUp, ChevronRight, Search } from "lucide-react";
import { useGetSearchBreakdownQuery } from "@/app/store";
import { compact } from "@/shared/lib";
import { errMessage } from "@/shared/lib/notify";
import { ErrorState } from "@/shared/ui/ErrorState";
import { useDemo } from "@/features/demo/context";
import { demoSearchBreakdown } from "@/features/demo/demoSearchConsole";
import type {
  SearchBreakdownDimension, SearchBreakdownRow, SearchBreakdownSort, SearchFilter, SearchType,
} from "@/shared/types";
import { METRIC_BY_KEY } from "../searchMetrics";
import { ClickDelta, PositionChip, ShareBar } from "./SearchCells";
import { BreakdownSkeleton } from "./SearchSkeletons";
import { SearchUpgradeNote } from "./SearchUpgradeNote";
import { SearchPager } from "./SearchPager";
import { SearchSectionHead } from "./SearchSectionHead";
import { useSearchEntitlements } from "../useSearchEntitlements";
import { readSort, writeSort, type BreakdownSortState } from "../breakdownSort";
import { useUrlParams } from "@/shared/lib/useUrlParams";
import classes from "./searchConsole.module.css";

const PAGE_SIZE = 25;

const plural = (word: string) => (word.endsWith("y") ? `${word.slice(0, -1)}ies` : `${word}s`);

export function SearchBreakdownTab({
  workspaceId,
  siteId,
  days,
  type,
  dimension,
  title,
  description,
  labelHeader,
  renderLabel,
  searchLabel,
  onOpenRow,
  filters,
}: {
  workspaceId: string;
  siteId: string;
  days: number;
  type: SearchType;
  dimension: SearchBreakdownDimension;
  title: string;
  description: string;
  labelHeader: string;
  renderLabel: (row: SearchBreakdownRow) => ReactNode;
  searchLabel?: (row: SearchBreakdownRow) => string;
  onOpenRow?: (row: SearchBreakdownRow) => void;
  filters?: SearchFilter[];
}) {
  const { params, patch } = useUrlParams();
  const filter = params.get("search") ?? "";
  const setFilter = (next: string) => patch({ search: next });
  const [q] = useDebouncedValue(filter.trim(), 300);
  const rawSort = params.get("sort");
  const sort = useMemo(() => readSort(rawSort), [rawSort]);
  const setSort = (next: (s: BreakdownSortState) => BreakdownSortState) => patch({ sort: writeSort(next(sort)) });
  const [page, setPage] = useState(1);
  const pageSize = PAGE_SIZE;
  const hasSearchLabel = typeof searchLabel === "function";
  const ent = useSearchEntitlements();

  useEffect(() => setPage(1), [q, sort, days, type, dimension, filters]);

  const realBreakdown = useGetSearchBreakdownQuery({
    workspaceId,
    siteId,
    dimension,
    days,
    type,
    page,
    pageSize,
    sort: sort.key,
    dir: sort.desc ? "desc" : "asc",
    q,
    filters,
  });

  const { demo } = useDemo();
  const demoFull = useMemo(() => (demo ? demoSearchBreakdown(dimension, days) : null), [demo, dimension, days]);
  const demoBreakdown = useMemo(() => {
    if (!demoFull) return null;
    const filtered = q
      ? demoFull.rows.filter((r) => r.key.toLowerCase().includes(q.toLowerCase()))
      : demoFull.rows;
    const sorted = [...filtered].sort((a, b) => {
      const dir = sort.desc ? -1 : 1;
      if (sort.key === "key") return dir * a.key.localeCompare(b.key);
      if (sort.key === "change") return dir * ((a.clicks - (a.previousClicks ?? 0)) - (b.clicks - (b.previousClicks ?? 0)));
      return dir * ((a[sort.key] ?? 0) - (b[sort.key] ?? 0));
    });
    const start = (page - 1) * pageSize;
    return {
      ...demoFull,
      rows: sorted.slice(start, start + pageSize),
      total: sorted.length,
      page,
      pageSize,
    };
  }, [demoFull, q, sort, page, pageSize]);

  const data = demoBreakdown ?? (realBreakdown.error ? realBreakdown.currentData : realBreakdown.data);
  const scope = JSON.stringify([dimension, days, type, filters]);
  const [shownScope, setShownScope] = useState("");
  const hasCurrent = Boolean(realBreakdown.currentData);
  useEffect(() => {
    if (hasCurrent) setShownScope(scope);
  }, [hasCurrent, scope]);
  const isLoading = !demoBreakdown && realBreakdown.isFetching && !hasCurrent && shownScope !== scope;
  const isFetching = demoBreakdown ? false : realBreakdown.isFetching;
  const error = demoBreakdown ? undefined : realBreakdown.error;

  if (isLoading) return <BreakdownSkeleton />;
  if (error && !data) {
    return (
      <ErrorState
        compact
        title="Couldn't load from Google"
        description={errMessage(error, "Search visibility data could not be loaded.")}
        onRetry={realBreakdown.refetch}
        retrying={realBreakdown.isFetching}
      />
    );
  }
  if (!data) return null;

  const maxClicks = Math.max(0, ...data.rows.map((r) => r.clicks));
  const offset = (data.page - 1) * data.pageSize;
  const showViews = dimension === "page" && ent.pageViews;

  const header = (key: SearchBreakdownSort, label: string, numeric = true) => (
    <Table.Th className={numeric ? classes.numCell : undefined}>
      <UnstyledButton
        className={classes.sortButton}
        data-active={sort.key === key || undefined}
        onClick={() => setSort((s) => ({ key, desc: s.key === key ? !s.desc : key !== "key" && key !== "position" }))}
      >
        {label}
        {sort.key === key && (sort.desc ? <ArrowDown size={11} /> : <ArrowUp size={11} />)}
      </UnstyledButton>
    </Table.Th>
  );

  return (
    <section className={classes.group}>
      <SearchSectionHead
        large
        title={
          <>
            {title}
            {data.totalAll > 0 && <span className={classes.groupCount}>{compact(data.totalAll)} total</span>}
          </>
        }
        description={
          <>
            {description}
            {data.truncated && " Google returns up to 25,000 rows per report."}
          </>
        }
        right={
          <Group gap="xs" wrap="nowrap" className={classes.searchGroup}>
            {isFetching && <Loader size={14} />}
            <TextInput
              size="sm"
              radius="md"
              className={classes.searchInput}
              placeholder={`Search ${plural(labelHeader.toLowerCase())}`}
              leftSection={<Search size={14} />}
              value={filter}
              onChange={(e) => setFilter(e.currentTarget.value)}
              aria-label={hasSearchLabel ? `Filter ${plural(labelHeader.toLowerCase())}` : `Search ${title.toLowerCase()}`}
            />
          </Group>
        }
      />

      <div className={classes.listCard}>
        {data.rows.length === 0 ? (
          <p className={classes.emptyRow}>
            {data.totalAll ? "Nothing matches that search." : "No data for this period yet."}
          </p>
        ) : (
          <ScrollArea className={classes.tableScroll}>
            <Table fz="xs" className={classes.table} highlightOnHover={Boolean(onOpenRow)}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th className={classes.rankCell}>#</Table.Th>
                  {header("key", labelHeader, false)}
                  {header("clicks", "Clicks")}
                  {header("change", "Change")}
                  {showViews && header("views", "Views")}
                  {header("impressions", "Impressions")}
                  {header("ctr", "CTR")}
                  {header("position", "Position")}
                  {onOpenRow && <Table.Th className={classes.chevronCell} />}
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {data.rows.map((row, i) => (
                  <Table.Tr
                    key={`${row.key}-${i}`}
                    className={onOpenRow ? classes.clickableRow : undefined}
                    onClick={onOpenRow ? () => onOpenRow(row) : undefined}
                  >
                    <Table.Td className={classes.rankCell}>{offset + i + 1}</Table.Td>
                    <Table.Td className={classes.labelCell} title={row.key}>
                      {renderLabel(row)}
                    </Table.Td>
                    <Table.Td className={classes.numCell}>
                      <ShareBar value={row.clicks} max={maxClicks} label={METRIC_BY_KEY.clicks.format(row.clicks)} />
                    </Table.Td>
                    <Table.Td className={classes.numCell}>
                      <ClickDelta clicks={row.clicks} previousClicks={row.previousClicks} />
                    </Table.Td>
                    {showViews && (
                      <Table.Td className={classes.numCell}>{METRIC_BY_KEY.clicks.format(row.views ?? 0)}</Table.Td>
                    )}
                    <Table.Td className={classes.numCell}>{METRIC_BY_KEY.impressions.format(row.impressions)}</Table.Td>
                    <Table.Td className={classes.numCell}>{METRIC_BY_KEY.ctr.format(row.ctr)}</Table.Td>
                    <Table.Td className={classes.numCell}>
                      <PositionChip position={row.position} />
                    </Table.Td>
                    {onOpenRow && (
                      <Table.Td className={classes.chevronCell}>
                        <ChevronRight size={14} />
                      </Table.Td>
                    )}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </div>

      {data.limitedTo ? (
        <SearchUpgradeNote>
          Showing your top {data.limitedTo} {labelHeader.toLowerCase()}s by clicks, out of{" "}
          {compact(data.totalAll)}. Upgrade to see and search every {labelHeader.toLowerCase()}.
        </SearchUpgradeNote>
      ) : null}

      <SearchPager page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
    </section>
  );
}
