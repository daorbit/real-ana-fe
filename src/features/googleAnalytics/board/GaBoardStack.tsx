import { useEffect, useState } from "react";
import { MonitorSmartphone } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import type { SerializedDockview } from "dockview-react";
import { orderedBoardSpecs } from "@/features/googleAnalytics/board/gaBoardStorage";
import { defaultBoardSpecs } from "@/features/googleAnalytics/board/gaDefaultBoard";
import { reportDimensionsOf, widgetSubtitle } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import { GaRefreshButton } from "@/features/googleAnalytics/board/GaRefreshButton";
import { stackLayout } from "@/features/googleAnalytics/board/gaStackLayout";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

type Props = { saved: SerializedDockview | null; onDims: (dims: string) => void };

export function GaBoardStack({ saved, onDims }: Props) {
  const { source } = useGaBoard();
  const [specs, setSpecs] = useState(() => (saved ? orderedBoardSpecs(saved) : defaultBoardSpecs()));

  useEffect(() => onDims(reportDimensionsOf(specs)), [specs, onDims]);

  if (specs.length === 0) {
    return (
      <EmptyState
        compact
        icon={MonitorSmartphone}
        title="Build your board on a larger screen"
        description="Open Google Analytics on a computer to add widgets. They show up here too."
      />
    );
  }

  return (
    <div className={classes.stack}>
      {specs.map((spec, i) => (
        <section key={i} className={classes.stackCard} data-layout={stackLayout(spec)}>
          <header className={classes.stackHead}>
            <div className={classes.stackText}>
              <span className={classes.tabTitle}>{spec.name}</span>
              <span className={classes.tabSub}>{widgetSubtitle(spec, source.period)}</span>
            </div>
            <GaRefreshButton spec={spec} />
          </header>
          <div className={classes.stackBody} data-flow={stackLayout(spec) === "flow" || undefined}>
            <GaWidgetBody spec={spec} onChange={(next) => setSpecs((list) => list.map((s, j) => (j === i ? next : s)))} />
          </div>
        </section>
      ))}
    </div>
  );
}
