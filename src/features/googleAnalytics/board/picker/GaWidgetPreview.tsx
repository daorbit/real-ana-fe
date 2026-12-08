import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { catalogItemOf, widgetSubtitle, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import boardClasses from "@/features/googleAnalytics/board/gaBoard.module.css";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = { spec: GaWidgetSpec; onChange: (spec: GaWidgetSpec) => void };

export function GaWidgetPreview({ spec, onChange }: Props) {
  const { source } = useGaBoard();
  const item = catalogItemOf(spec);
  return (
    <section className={classes.preview} aria-label="Preview">
      <header className={classes.previewHead}>
        <span className={boardClasses.tabText}>
          <span className={boardClasses.tabTitle}>{spec.name || item?.name}</span>
          <span className={boardClasses.tabSub}>{widgetSubtitle(spec, source.period)}</span>
        </span>
      </header>
      <div className={classes.previewBody}>
        <GaWidgetBody spec={spec} onChange={onChange} />
      </div>
    </section>
  );
}
