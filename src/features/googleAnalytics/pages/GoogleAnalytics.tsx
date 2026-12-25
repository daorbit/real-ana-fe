import { useCallback, useMemo, useState } from "react";
import { Button, Group } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { Download, Plus, Trash2 } from "lucide-react";
import type { DockviewApi } from "dockview-react";
import { AppShell } from "@/app/AppShell";
import { PageHeader } from "@/shared/ui/Page";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";
import { Bricks } from "@/shared/ui/Bricks";
import type { BrickRow } from "@/shared/lib/brickRows";
import { useTitle } from "@/shared/lib/useTitle";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { confirmDelete, notify } from "@/shared/lib/notify";
import { useWorkspace } from "@/features/workspace/context";
import { GaDateRangePicker } from "@/features/googleAnalytics/range/GaDateRangePicker";
import { useGaDateRange } from "@/features/googleAnalytics/range/useGaDateRange";
import { GaSetupScreen } from "@/features/googleAnalytics/setup/GaSetupScreen";
import { useGaWidgetSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { GaBoardWorkspace } from "@/features/googleAnalytics/board/GaBoardWorkspace";
import { GaBoardControls } from "@/features/googleAnalytics/board/GaBoardControls";
import { GaLockButton } from "@/features/googleAnalytics/board/GaLockButton";
import { GaMobileBar } from "@/features/googleAnalytics/board/GaMobileBar";
import { addWidget } from "@/features/googleAnalytics/board/gaDock";
import { GaFilterBar } from "@/features/googleAnalytics/filters/GaFilterBar";
import { useGaBoardFilters } from "@/features/googleAnalytics/filters/useGaBoardFilters";
import { filterLabel } from "@/features/googleAnalytics/filters/gaFilterDimensions";
import { useGaReportDownload } from "@/features/googleAnalytics/download/useGaReportDownload";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";
import { addQuestionWidgets } from "@/features/googleAnalytics/board/questions/addQuestionWidgets";
import { useDemo } from "@/features/demo/context";
import { usePermissions } from "@/features/workspace/context";

const COMPACT_QUERY = "(max-width: 48em), (pointer: coarse) and (max-width: 62em)";

const LOADING_ROWS: BrickRow[] = [{ height: 420 }, { height: 360, cols: 2 }];

function propertyLine(name: string, id: string): string {
  return name === id ? `GA4 property ${id}` : `GA4 property ${name} · ${id}`;
}

type PickerState = { opened: boolean; initialWidget: string | null; editing: GaWidgetSpec | null; panelId: string | null };

const CLOSED: PickerState = { opened: false, initialWidget: null, editing: null, panelId: null };

export default function GoogleAnalytics() {
  useTitle("Google Analytics");
  const workspaceId = useWorkspace().active?._id;
  const [dates, setDates] = useGaDateRange(workspaceId);
  const boardFilters = useGaBoardFilters();
  const source = useGaWidgetSource({ workspaceId, dates, filter: boardFilters.encoded });
  const compact = Boolean(useMediaQuery(COMPACT_QUERY));
  const [api, setApi] = useState<DockviewApi | null>(null);
  const [count, setCount] = useState(0);
  const [pickerState, setPickerState] = useState<PickerState>(CLOSED);
  const [locked, setLocked] = useState(false);
  const { demo } = useDemo();
  const canEdit = usePermissions().canEdit && !demo;

  const openPicker = useCallback(
    (widgetId?: string) => setPickerState({ ...CLOSED, opened: true, initialWidget: widgetId ?? null }),
    [],
  );
  const editWidget = useCallback(
    (panelId: string, spec: GaWidgetSpec) => setPickerState({ ...CLOSED, opened: true, editing: spec, panelId }),
    [],
  );
  const closePicker = useCallback(() => setPickerState((s) => ({ ...s, opened: false })), []);
  const addQuestion = useCallback(
    (question: GaQuestion) => {
      if (!api) return;
      const added = addQuestionWidgets(api, question);
      if (added === 0) notify.info("Those widgets are already on your board");
      else notify.success(added === 1 ? "Added 1 widget to your board" : `Added ${added} widgets to your board`);
    },
    [api],
  );
  const controls = useMemo(() => ({ openPicker, editWidget, addQuestion }), [openPicker, editWidget, addQuestion]);
  const picker = useMemo(() => ({ ...pickerState, onClose: closePicker }), [pickerState, closePicker]);

  const onAdd = useCallback(
    (spec: GaWidgetSpec) => {
      if (!api) return;
      const editing = pickerState.panelId ? api.getPanel(pickerState.panelId) : undefined;
      if (editing) {
        editing.api.updateParameters({ spec });
        editing.api.setTitle(spec.name);
        notify.success(`${spec.name} updated`);
        return;
      }
      addWidget(api, spec).api.setActive();
      notify.success(`${spec.name} added to your board`);
    },
    [api, pickerState.panelId],
  );

  const { filterBy: addBoardFilter } = boardFilters;
  const filterBy = useCallback(
    (dimension: string, value: string) => {
      addBoardFilter(dimension, value);
      notify.success(`Showing ${filterLabel(dimension).toLowerCase()}: ${value}`);
    },
    [addBoardFilter],
  );

  const clearBoard = () =>
    confirmDelete({
      title: "Clear this board?",
      body: "All widgets come off the board. Your Google Analytics data isn't touched.",
      confirmLabel: "Clear board",
      onConfirm: () => api?.clear(),
    });

  const ready = source.kind === "ready";
  const setupShown = source.kind !== "loading" && !ready;
  const editable = ready && !compact && Boolean(api) && canEdit;
  const report = useGaReportDownload(source.kind === "ready" && !demo ? source : null, api);

  return (
    <AppShell>
      <PageHeader
        title={setupShown ? undefined : "Google Analytics"}
        description={
          setupShown ? undefined : ready ? propertyLine(source.propertyName, source.propertyId) : "Your GA4 numbers, inside Quantalog."
        }
        docsPath={DOCS_SLUGS.googleAnalytics}
        actions={
          ready && !compact ? (
            <Group gap="xs" wrap="nowrap">
              <GaDateRangePicker value={dates} onChange={setDates} />
              {!demo && count > 0 && (
                <ToolbarIconButton
                  icon={Download}
                  label="Download report"
                  loading={report.busy}
                  onClick={() => void report.download()}
                />
              )}
              {editable && count > 0 && !locked && (
                <ToolbarIconButton icon={Trash2} label="Clear board" onClick={clearBoard} />
              )}
              {editable && count > 0 && <GaLockButton locked={locked} onToggle={() => setLocked((v) => !v)} />}
              {editable && (
                <Button size="xs" leftSection={<Plus size={14} />} onClick={() => openPicker()}>
                  Add widget
                </Button>
              )}
            </Group>
          ) : undefined
        }
      />
      {source.kind === "loading" ? (
        <Bricks rows={LOADING_ROWS} />
      ) : source.kind !== "ready" ? (
        <GaSetupScreen workspaceId={workspaceId} source={source} />
      ) : (
        <GaBoardControls.Provider value={controls}>
          {!demo && (
            <GaFilterBar
              workspaceId={source.workspaceId}
              filters={boardFilters.filters}
              onAdd={boardFilters.add}
              onRemove={boardFilters.remove}
              onClear={boardFilters.clear}
            />
          )}
          {compact && (
            <GaMobileBar
              propertyName={source.propertyName}
              propertyId={source.propertyId}
              dates={dates}
              onDates={setDates}
            />
          )}
          <GaBoardWorkspace
            key={source.workspaceId}
            source={source}
            compact={compact}
            locked={locked}
            picker={picker}
            onApi={setApi}
            onCount={setCount}
            onAdd={onAdd}
            onFilter={demo ? undefined : filterBy}
          />
        </GaBoardControls.Provider>
      )}
    </AppShell>
  );
}
