import { changeText } from "@/features/analytics/lib/homeMetrics";
import { trendValue, type HomeTrend, type TrendId } from "@/features/analytics/lib/homeTrends";
import classes from "@/features/analytics/components/home/trend/weekTrend.module.css";

type Props = { trends: HomeTrend[]; active: TrendId; onChoose: (id: TrendId) => void };

function TrendTab({ trend, active, onChoose }: { trend: HomeTrend; active: boolean; onChoose: Props["onChoose"] }) {
  const change = trend.total === null ? null : changeText(trend.total, trend.previous, trend.inverse);

  return (
    <button type="button" aria-pressed={active} onClick={() => onChoose(trend.id)}>
      <span>
        <img src={trend.logo} alt="" />
        {trend.name}
      </span>
      <b>{trend.total === null ? "–" : trendValue(trend.total, trend.scale)}</b>
      {change && <em data-good={change.flat ? undefined : change.good}>{change.text}</em>}
    </button>
  );
}

export function TrendTabs({ trends, active, onChoose }: Props) {
  return (
    <div className={classes.tabs} role="group" aria-label="Choose what the chart shows">
      {trends.map((trend) => (
        <TrendTab key={trend.id} trend={trend} active={trend.id === active} onChoose={onChoose} />
      ))}
    </div>
  );
}
