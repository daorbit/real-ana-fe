import type { IDockviewPanelProps } from "dockview-react";
import { isWidgetSpec, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaPanelParams } from "@/features/googleAnalytics/board/gaDock";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export function GaPanel({ params, api }: IDockviewPanelProps<GaPanelParams>) {
  const spec = params?.spec;
  const onChange = (next: GaWidgetSpec) => api.updateParameters({ spec: next });
  return <div className={classes.panel}>{isWidgetSpec(spec) && <GaWidgetBody spec={spec} onChange={onChange} />}</div>;
}
