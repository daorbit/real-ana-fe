import { SortableList } from "@/shared/ui/SortableList";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaGrip } from "@/features/googleAnalytics/board/GaGrip";
import { GaWidgetTools } from "@/features/googleAnalytics/board/cards/GaWidgetTools";
import { widgetSubtitle } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import cardClasses from "@/features/googleAnalytics/board/cards/gaCard.module.css";
import classes from "@/features/googleAnalytics/board/edit/gaEdit.module.css";

type Props = {
  widgets: GaBoardWidget[];
  onMove: (id: string, index: number) => void;
  onSettings: (id: string) => void;
  onRemove: (id: string) => void;
};

export function GaEditList({ widgets, onMove, onSettings, onRemove }: Props) {
  const { source } = useGaBoard();
  return (
    <div className={classes.list}>
      <SortableList
        items={widgets}
        itemClassName={classes.listItem}
        onReorder={(from, to) => onMove(widgets[from].id, to)}
        renderItem={({ id, spec }, handle) => (
          <div className={classes.listRow}>
            <button type="button" className={cardClasses.grip} {...handle} aria-label={`Move ${spec.name}`}>
              <GaGrip />
            </button>
            <div className={cardClasses.text}>
              <span className={cardClasses.title}>{spec.name}</span>
              <span className={cardClasses.sub}>{widgetSubtitle(spec, source.period)}</span>
            </div>
            <GaWidgetTools name={spec.name} onSettings={() => onSettings(id)} onRemove={() => onRemove(id)} />
          </div>
        )}
      />
    </div>
  );
}
