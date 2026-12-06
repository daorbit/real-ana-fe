import { GripVertical } from "lucide-react";
import type { IDockviewPanelHeaderProps } from "dockview-react";
import { isWidgetSpec, widgetSubtitle } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaPanelParams } from "@/features/googleAnalytics/board/gaDock";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

export function GaPanelTab({ params, api }: IDockviewPanelHeaderProps<GaPanelParams>) {
  const { source } = useGaBoard();
  const spec = params?.spec;
  const title = isWidgetSpec(spec) ? spec.name : api.title;
  return (
    <div className={classes.tab} title="Drag to move">
      <GripVertical size={14} className={classes.grip} aria-hidden />
      <span className={classes.tabText}>
        <span className={classes.tabTitle}>{title}</span>
        {isWidgetSpec(spec) && <span className={classes.tabSub}>{widgetSubtitle(spec, source.period)}</span>}
      </span>
    </div>
  );
}
