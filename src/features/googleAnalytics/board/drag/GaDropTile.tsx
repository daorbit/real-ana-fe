import { useDroppable } from "@dnd-kit/core";
import { BOARD_END } from "@/features/googleAnalytics/board/drag/gaBoardCollision";
import { useDropMark } from "@/features/googleAnalytics/board/drag/GaDropContext";
import { GaAddTile } from "@/features/googleAnalytics/board/grid/GaAddTile";

export function GaDropTile({ span, onClick }: { span: number; onClick: () => void }) {
  const { setNodeRef } = useDroppable({ id: BOARD_END });
  const { side } = useDropMark(BOARD_END);
  return <GaAddTile ref={setNodeRef} span={span} dropping={Boolean(side)} onClick={onClick} />;
}
