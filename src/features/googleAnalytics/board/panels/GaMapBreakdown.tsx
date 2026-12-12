import { lazy, Suspense } from "react";
import { Bricks } from "@/shared/ui/Bricks";
import { GaRankList, type GaRankRow } from "@/features/googleAnalytics/board/panels/GaRankList";
import classes from "@/features/googleAnalytics/board/panels/gaCountryMap.module.css";

const GaCountryMap = lazy(() => import("@/features/googleAnalytics/board/panels/GaCountryMap"));

const MAP_BRICKS = [{ height: 180 }];

export function GaMapBreakdown({
  rows,
  allRows,
  keyLabel,
  metricLabel,
  format,
  compare,
  onPick,
}: {
  rows: GaRankRow[];
  allRows: GaRankRow[];
  keyLabel: string;
  metricLabel: string;
  format: (value: number) => string;
  compare: boolean;
  onPick?: (key: string) => void;
}) {
  return (
    <div className={classes.split}>
      <div className={classes.mapSide}>
        <Suspense fallback={<Bricks rows={MAP_BRICKS} />}>
          <GaCountryMap rows={allRows} metricLabel={metricLabel} format={format} />
        </Suspense>
      </div>
      <GaRankList rows={rows} keyLabel={keyLabel} metricLabel={metricLabel} format={format} compare={compare} onPick={onPick} />
    </div>
  );
}
