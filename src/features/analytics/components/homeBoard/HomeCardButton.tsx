import type { ReactNode } from "react";
import { ActionIcon, Tooltip } from "@mantine/core";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeCardButton({
  label,
  tooltip,
  busy,
  onClick,
  children,
}: {
  label: string;
  tooltip: string;
  busy?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip label={tooltip} withArrow openDelay={300}>
      <ActionIcon
        size="md"
        variant="default"
        className={classes.iconButton}
        aria-label={label}
        aria-busy={busy}
        onClick={onClick}
      >
        {children}
      </ActionIcon>
    </Tooltip>
  );
}
