import type { ReactNode } from "react";
import classes from "./ConnectStart.module.css";

interface Props {
  title: string;
  text: string;
  children: ReactNode;
}

export function ConnectStepCard({ title, text, children }: Props) {
  return (
    <div className={classes.step}>
      <div className={classes.stepCopy}>
        <span className={classes.stepTitle}>{title}</span>
        <span className={classes.stepText}>{text}</span>
      </div>
      {children}
    </div>
  );
}
