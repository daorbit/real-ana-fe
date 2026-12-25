import { useShareVar } from "@/shared/hooks/useShareVar";
import classes from "@/features/analytics/components/home/homeBoard.module.css";

export function Meter({ share }: { share: number }) {
  const ref = useShareVar<HTMLSpanElement>(share);

  return (
    <span className={classes.meter} aria-hidden>
      <span ref={ref} className={classes.fill} />
    </span>
  );
}
