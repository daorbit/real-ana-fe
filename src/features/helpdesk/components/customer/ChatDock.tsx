import type { ReactNode } from "react";
import classes from "./ChatDock.module.css";

export function ChatDock({ children }: { children: ReactNode }) {
  return (
    <div className={classes.dock}>
      <div className={classes.inner}>{children}</div>
    </div>
  );
}
