import type { HomeLayout } from "@/features/analytics/homeLayout";
import { HomeBoardContext, type HomeBoardValue } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { HomeColumn } from "@/features/analytics/components/homeBoard/HomeColumn";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeGrid({ layout, value }: { layout: HomeLayout; value: HomeBoardValue }) {
  const { metrics, main, side } = layout;
  const single = main.length === 0 || side.length === 0;

  return (
    <HomeBoardContext.Provider value={value}>
      <div className={classes.board}>
        {metrics.length > 0 && <HomeColumn ids={metrics} className={classes.metrics} />}
        {main.length + side.length > 0 && (
          <div className={classes.columns} data-single={single || undefined}>
            {main.length > 0 && <HomeColumn ids={main} className={classes.column} />}
            {side.length > 0 && <HomeColumn ids={side} className={classes.column} />}
          </div>
        )}
      </div>
    </HomeBoardContext.Provider>
  );
}
