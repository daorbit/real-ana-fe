import type { HomeLayout } from "@/features/analytics/homeLayout";
import { HomeBoardContext, type HomeBoardValue } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { HomeColumn } from "@/features/analytics/components/homeBoard/HomeColumn";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeGrid({ layout, value }: { layout: HomeLayout; value: HomeBoardValue }) {
  return (
    <HomeBoardContext.Provider value={value}>
      <div className={classes.board}>
        <HomeColumn ids={layout.metrics} className={classes.metrics} />
        <div className={classes.columns}>
          <HomeColumn ids={layout.main} className={classes.column} />
          <HomeColumn ids={layout.side} className={classes.column} />
        </div>
      </div>
    </HomeBoardContext.Provider>
  );
}
