import { ActionIcon, Tooltip } from "@mantine/core";
import { GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

export function GaViewSwitch({ views, value, onChange }: { views: GaView[]; value: GaView; onChange: (view: GaView) => void }) {
  return (
    <div className={classes.viewSwitch} role="group" aria-label="Show as">
      {views.map((v) => {
        const meta = GA_VIEW_META[v];
        return (
          <Tooltip key={v} label={meta.label} withArrow openDelay={300}>
            <ActionIcon
              size="sm"
              variant="subtle"
              className={classes.iconButton}
              data-active={v === value || undefined}
              aria-label={meta.label}
              aria-pressed={v === value}
              onClick={() => onChange(v)}
            >
              <meta.icon size={14} />
            </ActionIcon>
          </Tooltip>
        );
      })}
    </div>
  );
}
