import { sparkPath } from "../../keywords";
import classes from "./keywords.module.css";

const WIDTH = 120;
const HEIGHT = 28;

export function PositionSpark({ points, label }: { points: Array<number | null>; label: string }) {
  const path = sparkPath(points, WIDTH, HEIGHT);
  if (!path) return <span className={classes.sparkEmpty}>Not enough data</span>;
  return (
    <svg className={classes.spark} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
