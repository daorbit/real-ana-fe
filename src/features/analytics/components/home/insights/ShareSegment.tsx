import { useShareVar } from "@/shared/hooks/useShareVar";
import { num } from "@/shared/lib";
import type { ShareLine } from "@/features/analytics/components/home/insights/ShareLines";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

export function ShareSegment({ line, total }: { line: ShareLine; total: number }) {
  const ref = useShareVar<HTMLSpanElement>(line.count / total);
  return <span ref={ref} className={classes.segment} data-share={line.id} title={`${line.name}: ${num(line.count)}`} />;
}
