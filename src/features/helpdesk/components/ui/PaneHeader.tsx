import type { ReactNode } from "react";
import { ActionIcon } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import classes from "./PaneHeader.module.css";

interface Props {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
}

export function PaneHeader({ title, subtitle, actions, onBack, backLabel = "Back" }: Props) {
  return (
    <header className={classes.header}>
      {onBack && (
        <ActionIcon
          variant="default"
          size={36}
          radius={10}
          className={classes.back}
          onClick={onBack}
          aria-label={backLabel}
        >
          <ArrowLeft size={18} />
        </ActionIcon>
      )}
      <div className={classes.main}>
        <h1 className={classes.title}>{title}</h1>
        {subtitle && <div className={classes.subtitle}>{subtitle}</div>}
      </div>
      {actions && <div className={classes.actions}>{actions}</div>}
    </header>
  );
}
