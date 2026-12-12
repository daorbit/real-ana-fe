import type { ReactNode } from "react";
import { ActionIcon } from "@mantine/core";
import { ChevronLeft, X } from "lucide-react";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = {
  title: string;
  step: string;
  onClose: () => void;
  onBack?: () => void;
  backLabel?: string;
  children?: ReactNode;
};

export function GaPickerHeader({ title, step, onClose, onBack, backLabel = "Back to widgets", children }: Props) {
  return (
    <header className={classes.header}>
      {onBack && (
        <ActionIcon variant="subtle" size="lg" className={classes.back} aria-label={backLabel} onClick={onBack}>
          <ChevronLeft size={18} />
        </ActionIcon>
      )}
      <div className={classes.titleText}>
        <h2 className={classes.title}>{title}</h2>
        <span className={classes.step}>{step}</span>
      </div>
      {children && <div className={classes.headerSlot}>{children}</div>}
      <ActionIcon variant="default" size="lg" className={classes.close} aria-label="Close" onClick={onClose}>
        <X size={16} />
      </ActionIcon>
    </header>
  );
}
