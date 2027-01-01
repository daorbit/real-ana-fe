import type { ReactNode } from "react";
import { useDroppable } from "@dnd-kit/core";
import { BOARD_AREA } from "@/features/googleAnalytics/board/drag/gaBoardCollision";

export function GaDropArea({ children }: { children: ReactNode }) {
  const { setNodeRef } = useDroppable({ id: BOARD_AREA });
  return <div ref={setNodeRef}>{children}</div>;
}
