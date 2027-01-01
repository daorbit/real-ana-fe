import { UnstyledButton } from "@mantine/core";
import { GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/side/gaSide.module.css";

export function GaViewTiles({ views, value, onChange }: { views: GaView[]; value: GaView; onChange: (view: GaView) => void }) {
  return (
    <div className={classes.views} role="radiogroup" aria-label="Show as">
      {views.map((view) => {
        const { icon: Icon, label } = GA_VIEW_META[view];
        return (
          <UnstyledButton
            key={view}
            role="radio"
            aria-checked={view === value}
            className={classes.view}
            data-active={view === value || undefined}
            onClick={() => onChange(view)}
          >
            <Icon size={19} strokeWidth={1.75} aria-hidden />
            {label}
          </UnstyledButton>
        );
      })}
    </div>
  );
}
