import type { ReactNode } from "react";
import { Brick } from "@/shared/ui/Bricks";
import classes from "./Workspaces.module.css";

interface Props {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  loading?: boolean;
}

export function Stat({ label, value, hint, loading = false }: Props) {
  return (
    <div className={classes.stat} aria-busy={loading || undefined}>
      <div className={classes.statLabel}>{label}</div>
      <div className={classes.statValue}>{loading ? <Brick height="1.2em" width={112} /> : value}</div>
      {hint && !loading && <div className={classes.statHint}>{hint}</div>}
    </div>
  );
}
