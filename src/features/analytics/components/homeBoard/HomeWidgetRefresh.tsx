import { ActionIcon, Tooltip } from "@mantine/core";
import { RotateCw } from "lucide-react";
import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { widgetLook } from "@/features/analytics/components/homeBoard/homeWidgetLook";
import { useHomeBoard } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeWidgetRefresh({ id }: { id: WidgetId }) {
  const { refresh, busy } = useHomeBoard();
  const { label, refresh: source } = widgetLook(id);
  if (!source) return null;
  const spinning = busy(source);
  return (
    <Tooltip label="Refresh" withArrow openDelay={300}>
      <ActionIcon
        size="md"
        variant="default"
        className={classes.iconButton}
        aria-label={`Refresh ${label}`}
        aria-busy={spinning}
        onClick={() => refresh(source)}
      >
        <RotateCw size={14} className={spinning ? "spin" : undefined} />
      </ActionIcon>
    </Tooltip>
  );
}
