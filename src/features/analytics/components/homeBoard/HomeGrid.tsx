import type { Placed } from "@/features/analytics/widgetCatalog";
import { HomeBoardContext, type HomeBoardValue } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { HomeCard } from "@/features/analytics/components/homeBoard/HomeCard";
import classes from "@/features/analytics/components/homeBoard/homeBoard.module.css";

export function HomeGrid({ layout, value }: { layout: Placed[]; value: HomeBoardValue }) {
  return (
    <HomeBoardContext.Provider value={value}>
      <div className={classes.grid}>
        {layout.map((placed) => (
          <HomeCard key={placed.id} placed={placed} />
        ))}
      </div>
    </HomeBoardContext.Provider>
  );
}
