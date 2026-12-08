import { GA_WIDTHS, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaWidgetPreview } from "@/features/googleAnalytics/board/picker/GaWidgetPreview";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = { spec: GaWidgetSpec; onChange: (spec: GaWidgetSpec) => void };

export function GaBoardPreview({ spec, onChange }: Props) {
  const width = GA_WIDTHS.find((w) => w.span === spec.span) ?? GA_WIDTHS[1];
  return (
    <div className={classes.previewPane}>
      <div className={classes.previewTop}>
        <span className={classes.fieldLabel}>Preview</span>
        <span className={classes.previewNote}>Starts {width.label.toLowerCase()} on the board</span>
      </div>
      <GaWidgetPreview spec={spec} onChange={onChange} />
    </div>
  );
}
