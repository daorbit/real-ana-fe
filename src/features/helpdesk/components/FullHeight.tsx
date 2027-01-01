import type { ReactNode } from "react";
import { useBodyPage } from "@/shared/lib/useBodyPage";
import classes from "./FullHeight.module.css";

export function FullHeight({ children }: { children: ReactNode }) {
  useBodyPage("helpdesk");
  return <div className={classes.page}>{children}</div>;
}
