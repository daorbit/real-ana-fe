import { useDraggable } from "@dnd-kit/core";
import { LIBRARY_PREFIX } from "@/features/googleAnalytics/board/drag/gaBoardCollision";
import { GaLibraryRow, type GaLibraryRowProps } from "@/features/googleAnalytics/board/side/GaLibraryRow";

export function GaDraggableRow(props: GaLibraryRowProps) {
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: `${LIBRARY_PREFIX}${props.item.id}` });
  return <GaLibraryRow {...props} ref={setNodeRef} handle={listeners ?? {}} dragging={isDragging} />;
}
