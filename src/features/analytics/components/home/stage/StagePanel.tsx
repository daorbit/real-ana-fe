import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Box } from "@mantine/core";
import { ArrowRight } from "lucide-react";
import { MetricRow } from "@/features/analytics/components/home/stage/MetricRow";
import { hourLabel } from "@/features/analytics/lib/homeWeeks";
import { changeText } from "@/features/analytics/lib/homeMetrics";
import type { HomeMetric } from "@/features/analytics/hooks/useHomeSelection";
import type { StageMetric } from "@/features/analytics/hooks/useStageMetrics";
import { num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/stage/homeStage.module.css";

type Props = {
  metrics: StageMetric[];
  selected: StageMetric;
  hour: number | null;
  reached: number;
  onlineNow: ReactNode;
  onChoose: (metric: HomeMetric) => void;
};

function Summary({ selected, hour, reached }: Pick<Props, "selected" | "hour" | "reached">) {
  if (selected.id === "live") {
    return (
      <p className={classes.summary}>
        {selected.unit(selected.total ?? 0)} online now
        <br />
        Updates every 30 seconds
      </p>
    );
  }
  if (hour !== null) {
    return (
      <p className={classes.summary}>
        {selected.unit(reached)} by <b>{hourLabel(hour)}</b>
        <br />
        {num(selected.total ?? 0)} for the day
      </p>
    );
  }
  const change = changeText(selected.total ?? 0, selected.previous);
  return (
    <p className={classes.summary} title={selected.previousNote}>
      {selected.unit(selected.total ?? 0)}, {selected.span}
      {change && (
        <>
          <br />
          <b data-good={change.flat ? undefined : change.good}>{change.text}</b> from {num(selected.previous ?? 0)}
        </>
      )}
    </p>
  );
}

export function StagePanel({ metrics, selected, hour, reached, onlineNow, onChoose }: Props) {
  const showing = hour !== null && selected.id === "visitors" ? reached : selected.total;

  return (
    <div className={classes.panel}>
      <div className={classes.big}>{showing === null ? "–" : num(showing)}</div>
      <Box hiddenFrom="sm" className={classes.panelLive}>
        {onlineNow}
      </Box>
      <Summary selected={selected} hour={hour} reached={reached} />
      <div className={classes.metrics} role="group" aria-label="Choose what the map shows">
        {metrics
          .filter((metric) => metric.id !== "live")
          .map((metric) => (
            <MetricRow key={metric.id} metric={metric} active={metric.id === selected.id} onChoose={onChoose} />
          ))}
      </div>
      <Link to="/app/analytics" className={classes.full}>
        Full analytics
        <ArrowRight size={14} aria-hidden />
      </Link>
    </div>
  );
}
