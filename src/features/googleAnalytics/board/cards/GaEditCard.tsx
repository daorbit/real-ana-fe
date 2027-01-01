import { useCallback, useEffect, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { GaGrip } from "@/features/googleAnalytics/board/GaGrip";
import { GaCard } from "@/features/googleAnalytics/board/cards/GaCard";
import { GaWidgetTools } from "@/features/googleAnalytics/board/cards/GaWidgetTools";
import { useDropMark } from "@/features/googleAnalytics/board/drag/GaDropContext";
import { GaSizePicker } from "@/features/googleAnalytics/board/form/GaSizePicker";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import classes from "@/features/googleAnalytics/board/cards/gaCard.module.css";

type Props = {
  widget: GaBoardWidget;
  span: number;
  flow: boolean;
  ring: boolean;
  onSettings: () => void;
  onRemove: () => void;
  onSpec: (spec: GaWidgetSpec) => void;
};

export function GaEditCard({ widget, span, flow, ring, onSettings, onRemove, onSpec }: Props) {
  const { id, spec } = widget;
  const node = useRef<HTMLElement | null>(null);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useSortable({ id });
  const drop = useDropMark(id);
  const ref = useCallback(
    (element: HTMLElement | null) => {
      node.current = element;
      setNodeRef(element);
    },
    [setNodeRef],
  );

  useEffect(() => {
    if (ring) node.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [ring]);

  return (
    <GaCard
      ref={ref}
      spec={spec}
      span={span}
      flow={flow}
      still
      ring={ring}
      dragging={isDragging}
      drop={drop}
      leading={
        <button
          type="button"
          ref={setActivatorNodeRef}
          className={classes.grip}
          {...attributes}
          {...listeners}
          aria-label={`Move ${spec.name}`}
        >
          <GaGrip />
        </button>
      }
      actions={<GaWidgetTools name={spec.name} onSettings={onSettings} onRemove={onRemove} />}
      footer={<GaSizePicker name={spec.name} value={spec.span} onChange={(next) => onSpec({ ...spec, span: next })} />}
    />
  );
}
