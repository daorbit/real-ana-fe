import type { RadarOverview } from "../types";

export function radarIsEmpty(overview: RadarOverview): boolean {
  const { counts } = overview;
  return (
    overview.opportunities.length === 0 &&
    counts.active + counts.high + counts.planned + counts.investigating + counts.resolved + counts.snoozed === 0
  );
}
