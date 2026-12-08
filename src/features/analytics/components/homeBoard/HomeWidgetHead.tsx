import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { widgetLook } from "@/features/analytics/components/homeBoard/homeWidgetLook";
import { HomeSourceLogo } from "@/features/analytics/components/homeBoard/HomeSourceLogo";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeWidgetHead({ id }: { id: WidgetId }) {
  const { label, subtitle } = widgetLook(id);
  return (
    <div className={classes.head}>
      <span className={classes.title}>{label}</span>
      <span className={classes.subtitle}>
        <HomeSourceLogo id={id} />
        {subtitle && <span className={classes.subtitleText}>{subtitle}</span>}
      </span>
    </div>
  );
}
