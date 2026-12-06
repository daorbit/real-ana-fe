import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { catalogItemOf, viewsFor, widgetSubtitle, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import { GaViewSwitch } from "@/features/googleAnalytics/board/GaViewSwitch";
import boardClasses from "@/features/googleAnalytics/board/gaBoard.module.css";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export function GaWidgetPreview({ spec, onChange }: { spec: GaWidgetSpec; onChange: (spec: GaWidgetSpec) => void }) {
  const { source } = useGaBoard();
  const item = catalogItemOf(spec);
  const views = item ? viewsFor(item, spec.metric) : [];
  return (
    <section className={classes.preview} aria-label="Preview">
      <header className={classes.previewHead}>
        <span className={boardClasses.tabText}>
          <span className={boardClasses.tabTitle}>{spec.name || item?.name}</span>
          <span className={boardClasses.tabSub}>{widgetSubtitle(spec, source.period)}</span>
        </span>
        {views.length > 1 && <GaViewSwitch views={views} value={spec.view} onChange={(view) => onChange({ ...spec, view })} />}
      </header>
      <div className={classes.previewBody}>
        <GaWidgetBody spec={spec} onChange={onChange} />
      </div>
    </section>
  );
}
