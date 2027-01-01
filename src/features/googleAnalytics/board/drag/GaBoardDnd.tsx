import { useMemo, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import { GA_CATALOG_BY_ID, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import {
  BOARD_END,
  LIBRARY_PREFIX,
  boardCollision,
  dropSpotOf,
  type GaDropSpot,
} from "@/features/googleAnalytics/board/drag/gaBoardCollision";
import { GaDropContext, IDLE_DROP, type GaDropState } from "@/features/googleAnalytics/board/drag/GaDropContext";
import { GaDragPreview } from "@/features/googleAnalytics/board/drag/GaDragPreview";

type Props = {
  widgets: GaBoardWidget[];
  onMove: (id: string, index: number) => void;
  onInsert: (item: GaCatalogItem, index: number) => void;
  children: ReactNode;
};

function sameSpot(a: GaDropSpot | null, b: GaDropSpot | null): boolean {
  return a?.overId === b?.overId && a?.after === b?.after && a?.wide === b?.wide;
}

function libraryItem(activeId: string | null): GaCatalogItem | undefined {
  return activeId?.startsWith(LIBRARY_PREFIX) ? GA_CATALOG_BY_ID[activeId.slice(LIBRARY_PREFIX.length)] : undefined;
}

export function GaBoardDnd({ widgets, onMove, onInsert, children }: Props) {
  const [drop, setDrop] = useState<GaDropState>(IDLE_DROP);
  const ids = useMemo(() => widgets.map((widget) => widget.id), [widgets]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const spotOf = ({ active, collisions }: DragMoveEvent | DragEndEvent) => {
    const from = ids.indexOf(String(active.id));
    return dropSpotOf(collisions, (overId) => from >= 0 && from < ids.indexOf(overId));
  };

  const track = (event: DragMoveEvent) => {
    const spot = spotOf(event);
    setDrop((current) => (sameSpot(current.spot, spot) ? current : { ...current, spot }));
  };

  const finish = (event: DragEndEvent) => {
    const spot = spotOf(event);
    setDrop(IDLE_DROP);
    if (!spot) return;
    const activeId = String(event.active.id);
    const over = spot.overId === BOARD_END ? ids.length : ids.indexOf(spot.overId);
    if (over < 0 || spot.overId === activeId) return;
    const target = over + (spot.after ? 1 : 0);
    const item = libraryItem(activeId);
    if (item) onInsert(item, target);
    else onMove(activeId, ids.indexOf(activeId) < target ? target - 1 : target);
  };

  const dragged = widgets.find((widget) => widget.id === drop.activeId)?.spec;
  const previewItem = libraryItem(drop.activeId) ?? (dragged ? GA_CATALOG_BY_ID[dragged.widget] : undefined);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={boardCollision}
      onDragStart={({ active }) => setDrop({ activeId: String(active.id), spot: null })}
      onDragMove={track}
      onDragOver={track}
      onDragEnd={finish}
      onDragCancel={() => setDrop(IDLE_DROP)}
    >
      <GaDropContext.Provider value={drop}>
        <SortableContext items={ids}>{children}</SortableContext>
      </GaDropContext.Provider>
      <DragOverlay dropAnimation={null}>
        {previewItem && <GaDragPreview name={dragged?.name ?? previewItem.name} item={previewItem} />}
      </DragOverlay>
    </DndContext>
  );
}
