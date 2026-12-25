import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { Point } from "@/features/analytics/components/home/map/mapView";
import classes from "@/features/analytics/components/home/map/worldCanvas.module.css";

export function MapPoint({ at: [x, y], children }: { at: Point; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ref.current?.style.setProperty("transform", `translate(${x}px, ${y}px)`);
  }, [x, y]);

  return (
    <div ref={ref} className={classes.point}>
      {children}
    </div>
  );
}
