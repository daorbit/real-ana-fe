import { closestCenter, pointerWithin, type Collision, type CollisionDetection } from "@dnd-kit/core";

export const BOARD_AREA = "board:area";
export const BOARD_END = "board:end";
export const LIBRARY_PREFIX = "library:";

const FULL_ROW_SHARE = 0.9;

export type GaDropSpot = { overId: string; after: boolean; wide: boolean };

export const boardCollision: CollisionDetection = (args) => {
  const { pointerCoordinates: pointer, droppableContainers, droppableRects } = args;
  const hits = pointerWithin(args);
  if (pointer && hits.length === 0) return [];

  const direct = hits.find((hit) => hit.id !== BOARD_AREA);
  const nearest = direct
    ? [direct]
    : closestCenter({
        ...args,
        collisionRect: pointer
          ? { left: pointer.x, right: pointer.x, top: pointer.y, bottom: pointer.y, width: 0, height: 0 }
          : args.collisionRect,
        droppableContainers: droppableContainers.filter((container) => container.id !== BOARD_AREA),
      });
  const target = nearest[0];
  const rect = target ? droppableRects.get(target.id) : undefined;
  if (!target || !rect) return [];

  const area = droppableRects.get(BOARD_AREA);
  const wide = Boolean(area && rect.width > area.width * FULL_ROW_SHARE);
  const after = !pointer
    ? null
    : wide
      ? pointer.y > rect.top + rect.height / 2
      : pointer.x > rect.left + rect.width / 2;
  return [{ ...target, data: { ...target.data, after, wide } }];
};

export function dropSpotOf(collisions: Collision[] | null, movingDown: (overId: string) => boolean): GaDropSpot | null {
  const target = collisions?.[0];
  if (!target) return null;
  const overId = String(target.id);
  const after = typeof target.data?.after === "boolean" ? target.data.after : movingDown(overId);
  return { overId, after: overId !== BOARD_END && after, wide: Boolean(target.data?.wide) };
}
