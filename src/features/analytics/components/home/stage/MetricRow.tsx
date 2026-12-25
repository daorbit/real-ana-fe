import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import type { HomeMetric } from "@/features/analytics/hooks/useHomeSelection";
import type { StageMetric } from "@/features/analytics/hooks/useStageMetrics";
import { compact, num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/stage/homeStage.module.css";

const COMPACT_FROM = 10_000;

function MetricName({ metric }: { metric: StageMetric }) {
  return (
    <>
      {metric.logo && <img src={metric.logo} alt="" className={classes.metricLogo} />}
      <span>{metric.name}</span>
    </>
  );
}

export function MetricRow({
  metric,
  active,
  onChoose,
}: {
  metric: StageMetric;
  active: boolean;
  onChoose: (metric: HomeMetric) => void;
}) {
  if (metric.setupPath) {
    return (
      <Link to={metric.setupPath} className={classes.metric}>
        <MetricName metric={metric} />
        <span className={classes.setup}>Set up</span>
      </Link>
    );
  }

  return (
    <button type="button" className={classes.metric} aria-pressed={active} onClick={() => onChoose(metric.id)}>
      <MetricName metric={metric} />
      <b>{metric.total === null ? "–" : metric.total >= COMPACT_FROM ? compact(metric.total) : num(metric.total)}</b>
      <Check size={12} strokeWidth={2.6} className={classes.check} aria-hidden />
    </button>
  );
}
