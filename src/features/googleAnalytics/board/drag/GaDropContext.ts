import { createContext, useContext } from "react";
import type { GaDropSpot } from "@/features/googleAnalytics/board/drag/gaBoardCollision";

export type GaDropState = { activeId: string | null; spot: GaDropSpot | null };

export const IDLE_DROP: GaDropState = { activeId: null, spot: null };

export const GaDropContext = createContext<GaDropState>(IDLE_DROP);

export function useDropMark(id: string): { side: "before" | "after" | undefined; wide: boolean } {
  const { activeId, spot } = useContext(GaDropContext);
  if (!spot || spot.overId !== id || activeId === id) return { side: undefined, wide: false };
  return { side: spot.after ? "after" : "before", wide: spot.wide };
}
