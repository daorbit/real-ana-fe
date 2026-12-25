import { Bricks } from "@/shared/ui/Bricks";
import type { BrickRow } from "@/shared/lib/brickRows";

const ROWS: BrickRow[] = [{ height: 640 }, { height: 390 }, { height: 420, split: "lead" }];

export function HomeSkeleton() {
  return <Bricks rows={ROWS} />;
}
