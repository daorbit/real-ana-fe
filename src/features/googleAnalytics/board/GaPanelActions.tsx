import { useEffect, useState } from "react";
import type { IDockviewHeaderActionsProps } from "dockview-react";
import { catalogItemOf, viewsFor } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { reportKeyOf } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { downloadReportCsv } from "@/features/googleAnalytics/download/gaWidgetCsv";
import { usePanelSpec } from "@/features/googleAnalytics/board/usePanelSpec";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { useGaBoardControls } from "@/features/googleAnalytics/board/GaBoardControls";
import { GaPanelMenu } from "@/features/googleAnalytics/board/GaPanelMenu";
import { GaRefreshButton } from "@/features/googleAnalytics/board/GaRefreshButton";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

function useMaximized(api: IDockviewHeaderActionsProps["api"], containerApi: IDockviewHeaderActionsProps["containerApi"]) {
  const [maximized, setMaximized] = useState(() => api.isMaximized());
  useEffect(() => {
    const sub = containerApi.onDidMaximizedGroupChange(() => setMaximized(api.isMaximized()));
    return () => sub.dispose();
  }, [api, containerApi]);
  return maximized;
}

export function GaPanelActions({ activePanel, api, containerApi }: IDockviewHeaderActionsProps) {
  const { locked, reports, source } = useGaBoard();
  const { editWidget } = useGaBoardControls();
  const { spec, update } = usePanelSpec(activePanel);
  const maximized = useMaximized(api, containerApi);
  const item = spec ? catalogItemOf(spec) : undefined;
  if (!spec || !item) return null;
  const views = viewsFor(item, spec.metric);
  const report = item.kind === "report" ? reports.data?.reports[reportKeyOf(item)] : undefined;
  const csv = report?.rows.length ? () => downloadReportCsv(spec.name, item, report, source.period) : undefined;

  return (
    <div className={classes.actions}>
      <GaRefreshButton spec={spec} />
      <GaPanelMenu
        name={spec.name}
        views={views}
        view={spec.view}
        maximized={maximized}
        onView={(view) => update({ ...spec, view })}
        onToggleSize={() => (maximized ? api.exitMaximized() : api.maximize())}
        onEdit={locked || !activePanel ? undefined : () => editWidget(activePanel.id, spec)}
        onDownload={csv}
        onRemove={locked ? undefined : () => activePanel?.api.close()}
      />
    </div>
  );
}
