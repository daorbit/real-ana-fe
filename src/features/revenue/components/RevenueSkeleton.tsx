import { Bricks } from "@/shared/ui/Bricks";

const ROWS = [{ height: 84, cols: 4 as const }, { height: 36 }, { height: 320 }];

export function RevenueSkeleton() {
  return <Bricks rows={ROWS} label="Loading revenue" />;
}
