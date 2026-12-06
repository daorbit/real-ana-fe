import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { widgetLook } from "@/features/analytics/components/homeBoard/homeWidgetLook";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeWidgetHead({ id }: { id: WidgetId }) {
  const { label, subtitle, icon: Icon, tone } = widgetLook(id);
  return (
    <div className={classes.head}>
      <span className={classes.iconTile} data-tone={tone} aria-hidden>
        <Icon size={16} />
      </span>
      <span className={classes.headText}>
        <span className={classes.title}>{label}</span>
        {subtitle && <span className={classes.subtitle}>{subtitle}</span>}
      </span>
    </div>
  );
}
