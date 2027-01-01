import { useCallback, useMemo } from "react";
import { Group } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { Download } from "lucide-react";
import { Bricks } from "@/shared/ui/Bricks";
import { PageTabs } from "@/shared/ui/PageTabs";
import { pageTabId, pageTabPanelId } from "@/shared/ui/pageTabIds";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";
import type { BrickRow } from "@/shared/lib/brickRows";
import { notify } from "@/shared/lib/notify";
import { useDemo } from "@/features/demo/context";
import { GaBoardButtons } from "@/features/googleAnalytics/board/GaBoardButtons";
import { GaBoardContext, type GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaEditBoard } from "@/features/googleAnalytics/board/GaEditBoard";
import { GaMobileBar } from "@/features/googleAnalytics/board/GaMobileBar";
import { GaMyBoard } from "@/features/googleAnalytics/board/GaMyBoard";
import { GaPageHeader } from "@/features/googleAnalytics/board/GaPageHeader";
import { GaTopicBoard } from "@/features/googleAnalytics/board/GaTopicBoard";
import { useGaEditing } from "@/features/googleAnalytics/board/edit/useGaEditing";
import { specsOf, toWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import { GA_TABS, GA_TABS_ID, topicSpecs } from "@/features/googleAnalytics/board/gaTabs";
import { mergeDimensions, reportDimensionsOf, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { useGaBoardEditor } from "@/features/googleAnalytics/board/useGaBoardEditor";
import { useGaBoardLayout } from "@/features/googleAnalytics/board/useGaBoardLayout";
import { useGaBoardReports } from "@/features/googleAnalytics/board/useGaBoardReports";
import { useGaTab } from "@/features/googleAnalytics/board/useGaTab";
import { useGaReportDownload } from "@/features/googleAnalytics/download/useGaReportDownload";
import { GaFilterBar } from "@/features/googleAnalytics/filters/GaFilterBar";
import { filterLabel } from "@/features/googleAnalytics/filters/gaFilterDimensions";
import type { useGaBoardFilters } from "@/features/googleAnalytics/filters/useGaBoardFilters";
import { GaHero } from "@/features/googleAnalytics/hero/GaHero";
import { GaInsights } from "@/features/googleAnalytics/insights/GaInsights";
import { GA_INSIGHT_DIMENSIONS } from "@/features/googleAnalytics/insights/gaMovers";
import { GaDateRangePicker } from "@/features/googleAnalytics/range/GaDateRangePicker";
import type { GaDateRange } from "@/features/googleAnalytics/range/gaDateRange";

const COMPACT_QUERY = "(max-width: 48em), (pointer: coarse) and (max-width: 62em)";
const LOADING_ROWS: BrickRow[] = [{ height: 330 }, { height: 360, cols: 3 }];
const INSIGHT_DIMS = GA_INSIGHT_DIMENSIONS.join(",");

type Props = {
  source: GaReadySource;
  dates: GaDateRange;
  onDates: (dates: GaDateRange) => void;
  filters: ReturnType<typeof useGaBoardFilters>;
};

function propertyLine({ propertyName, propertyId }: GaReadySource): string {
  return propertyName === propertyId ? `GA4 property ${propertyId}` : `GA4 property ${propertyName} · ${propertyId}`;
}

export function GaReadyPage({ source, dates, onDates, filters }: Props) {
  const { demo } = useDemo();
  const compact = Boolean(useMediaQuery(COMPACT_QUERY));
  const [tab, setTab] = useGaTab();
  const layout = useGaBoardLayout(source.workspaceId);
  const editor = useGaBoardEditor(layout);
  const firstVisit = layout.firstVisit && !editor.touched;
  const editing = useGaEditing(editor, { compact, firstVisit });

  const { widgets } = editor;
  const canEdit = layout.canEdit;
  const onBoard = tab === "board";
  const starting = canEdit && (firstVisit || widgets.length === 0);

  const specs = useMemo(() => {
    if (tab !== "board") return topicSpecs(tab);
    return layout.loading || (starting && !editing.open) ? [] : specsOf(widgets);
  }, [tab, layout.loading, starting, editing.open, widgets]);
  const dims = useMemo(() => {
    const wanted = reportDimensionsOf(specs);
    return onBoard && !editing.open && !layout.loading ? mergeDimensions(wanted, INSIGHT_DIMS) : wanted;
  }, [specs, onBoard, editing.open, layout.loading]);
  const building = Boolean(editing.selectedId && widgets.find((w) => w.id === editing.selectedId)?.spec.custom);
  const reports = useGaBoardReports(source, dims, building);
  const download = useGaReportDownload(demo ? null : source, specs);

  const { filterBy: addFilter } = filters;
  const filterBy = useCallback(
    (dimension: string, value: string) => {
      addFilter(dimension, value);
      notify.success(`Showing ${filterLabel(dimension).toLowerCase()}: ${value}`);
    },
    [addFilter],
  );

  const addToBoard = (spec: GaWidgetSpec) => {
    const widget = toWidget(spec);
    editor.insert(widget);
    notify.undo({
      message: `${spec.name} added to your board`,
      onCommit: () => undefined,
      onUndo: () => editor.remove(widget.id),
    });
  };
  const addWidgets = () => {
    setTab("board");
    editing.addWidgets();
  };

  const buttons = canEdit && !layout.loading && !editing.open && (
    <GaBoardButtons onEdit={onBoard && !starting ? editing.edit : undefined} onAdd={addWidgets} />
  );
  const header = (
    <GaPageHeader
      description={propertyLine(source)}
      actions={
        compact ? undefined : (
          <Group gap="xs" wrap="nowrap">
            <GaDateRangePicker value={dates} onChange={onDates} />
            {!demo && !editing.open && specs.length > 0 && (
              <ToolbarIconButton
                icon={Download}
                label="Download report"
                loading={download.busy}
                onClick={() => void download.download()}
              />
            )}
            {buttons}
          </Group>
        )
      }
    />
  );

  return (
    <GaBoardContext.Provider value={{ source, reports, filterBy: demo ? undefined : filterBy }}>
      {editing.open ? (
        <GaEditBoard header={header} editor={editor} editing={editing} compact={compact} saveState={layout.saveState} />
      ) : (
        <>
          {header}
          {compact && (
            <GaMobileBar
              propertyName={source.propertyName}
              propertyId={source.propertyId}
              dates={dates}
              onDates={onDates}
              actions={buttons}
            />
          )}
          <PageTabs items={GA_TABS} active={tab} onChange={setTab} label="Google Analytics views" idPrefix={GA_TABS_ID} />
          {!demo && (
            <GaFilterBar
              workspaceId={source.workspaceId}
              filters={filters.filters}
              onAdd={filters.add}
              onRemove={filters.remove}
              onClear={filters.clear}
            />
          )}
          <div role="tabpanel" id={pageTabPanelId(GA_TABS_ID, tab)} aria-labelledby={pageTabId(GA_TABS_ID, tab)}>
            {layout.loading && onBoard ? (
              <Bricks rows={LOADING_ROWS} />
            ) : tab === "board" ? (
              <>
                <GaHero />
                <GaMyBoard editor={editor} editing={editing} canEdit={canEdit} starting={starting} />
                <GaInsights />
              </>
            ) : (
              <GaTopicBoard
                specs={specs}
                onBoard={new Set(firstVisit ? [] : widgets.map((widget) => widget.spec.widget))}
                onAdd={canEdit ? addToBoard : undefined}
              />
            )}
          </div>
        </>
      )}
    </GaBoardContext.Provider>
  );
}
