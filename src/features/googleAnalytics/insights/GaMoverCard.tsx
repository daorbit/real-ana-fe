import { UnstyledButton } from "@mantine/core";
import { num } from "@/shared/lib";
import { StatDelta } from "@/shared/ui/stat/StatDelta";
import type { GaMover } from "@/features/googleAnalytics/insights/gaMovers";
import classes from "@/features/googleAnalytics/insights/gaInsights.module.css";

export function GaMoverCard({ mover, onPick }: { mover: GaMover; onPick?: () => void }) {
  return (
    <UnstyledButton
      className={classes.mover}
      onClick={onPick}
      disabled={!onPick}
      aria-label={onPick ? `Filter the page to ${mover.dimensionLabel.toLowerCase()} ${mover.key}` : undefined}
      title={mover.key}
    >
      <span className={classes.moverLabel}>{mover.dimensionLabel}</span>
      <span className={classes.moverKey}>{mover.key}</span>
      <span className={classes.moverFoot}>
        {mover.change === null ? <span className={classes.moverNew}>New</span> : <StatDelta delta={mover.change} />}
        <span className={classes.moverCounts}>
          {num(mover.current)} {mover.unit}, was {num(mover.previous)}
        </span>
      </span>
    </UnstyledButton>
  );
}
