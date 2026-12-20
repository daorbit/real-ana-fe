import { Bricks } from "@/shared/ui/Bricks";
import type { BrickRow } from "@/shared/lib/brickRows";

const ROWS: BrickRow[] = [{ height: 120 }, { height: 320 }, { height: 260 }];

export function NotificationsSkeleton() {
  return <Bricks rows={ROWS} label="Loading notification settings" />;
}
