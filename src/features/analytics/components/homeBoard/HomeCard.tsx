import { DockedContext } from "@/shared/ui/widgetChrome/docked";
import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { useHomeBoard } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { HomeWidgetHead } from "@/features/analytics/components/homeBoard/HomeWidgetHead";
import { HomeWidgetRefresh } from "@/features/analytics/components/homeBoard/HomeWidgetRefresh";
import { HomeSourceLogo } from "@/features/analytics/components/homeBoard/HomeSourceLogo";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeCard({ id }: { id: WidgetId }) {
  const { render, actions, fresh } = useHomeBoard();

  return (
    <section className={classes.card} data-fresh={fresh?.(id) || undefined}>
      <header className={classes.cardHead}>
        <HomeWidgetHead id={id} />
        <div className={classes.actions}>
          {actions?.(id)}
          <HomeSourceLogo id={id} />
          <HomeWidgetRefresh id={id} />
        </div>
      </header>
      <DockedContext.Provider value>
        <div className={classes.body}>{render(id)}</div>
      </DockedContext.Provider>
    </section>
  );
}
