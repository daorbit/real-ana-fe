import { DockedContext } from "@/shared/ui/widgetChrome/docked";
import { useMasonryRows } from "@/shared/hooks/useMasonryRows";
import type { Placed } from "@/features/analytics/widgetCatalog";
import { useHomeBoard } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { HomeWidgetHead } from "@/features/analytics/components/homeBoard/HomeWidgetHead";
import { HomeWidgetRefresh } from "@/features/analytics/components/homeBoard/HomeWidgetRefresh";
import { HomeSourceLogo } from "@/features/analytics/components/homeBoard/HomeSourceLogo";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeCard({ placed }: { placed: Placed }) {
  const { render } = useHomeBoard();
  const masonryRef = useMasonryRows();
  const { id, span } = placed;

  return (
    <section ref={masonryRef} className={classes.card} data-span={span}>
      <header className={classes.cardHead}>
        <HomeWidgetHead id={id} />
        <div className={classes.actions}>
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
