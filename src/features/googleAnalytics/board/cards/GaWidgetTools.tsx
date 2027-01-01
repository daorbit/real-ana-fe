import { ActionIcon, Tooltip } from "@mantine/core";
import { SlidersHorizontal, X } from "lucide-react";
import classes from "@/features/googleAnalytics/board/cards/gaCard.module.css";

export function GaWidgetTools({ name, onSettings, onRemove }: { name: string; onSettings: () => void; onRemove: () => void }) {
  return (
    <>
      <Tooltip label="Change widget" withArrow openDelay={300}>
        <ActionIcon size="md" variant="subtle" className={classes.icon} aria-label={`Change ${name}`} onClick={onSettings}>
          <SlidersHorizontal size={16} />
        </ActionIcon>
      </Tooltip>
      <Tooltip label="Remove" withArrow openDelay={300}>
        <ActionIcon size="md" variant="subtle" className={classes.icon} aria-label={`Remove ${name}`} onClick={onRemove}>
          <X size={17} />
        </ActionIcon>
      </Tooltip>
    </>
  );
}
