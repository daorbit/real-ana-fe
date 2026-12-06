import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import dayjs from "dayjs";
import { compact, num } from "@/shared/lib";
import type { GoogleAnalyticsOverview } from "@/shared/types";
import classes from "@/features/googleAnalytics/widgets/gaWidgets.module.css";

type Point = GoogleAnalyticsOverview["daily"][number];

export const GA_TREND_SERIES = [
  { key: "users", label: "Users", color: "var(--viz-1)" },
  { key: "sessions", label: "Sessions", color: "var(--viz-7)" },
] as const;

const AXIS_TICK = { fontSize: 11, fill: "var(--muted)" };

function TrendTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className={classes.tooltip}>
      <div className={classes.tooltipDate}>{dayjs(point.date).format("ddd, MMM D, YYYY")}</div>
      {GA_TREND_SERIES.map((s) => (
        <div key={s.key} className={classes.tooltipRow}>
          <span className={`${classes.tooltipLabel} ${classes.series}`} data-series={s.key}>
            <span className={classes.dot} />
            {s.label}
          </span>
          <span className={classes.tooltipValue}>{num(point[s.key])}</span>
        </div>
      ))}
    </div>
  );
}

export function GaTrendLegend() {
  return (
    <div className={classes.legend}>
      {GA_TREND_SERIES.map((s) => (
        <span key={s.key} className={`${classes.legendItem} ${classes.series}`} data-series={s.key}>
          <span className={classes.legendLine} />
          {s.label}
        </span>
      ))}
    </div>
  );
}

export function GaTrendChart({ daily }: { daily: Point[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={daily} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tick={AXIS_TICK}
          tickLine={false}
          axisLine={false}
          minTickGap={32}
          tickFormatter={(d: string) => dayjs(d).format("MMM D")}
        />
        <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={48} allowDecimals={false} tickFormatter={compact} />
        <Tooltip content={<TrendTooltip />} cursor={{ stroke: "var(--border-strong)", strokeWidth: 1 }} />
        {GA_TREND_SERIES.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: s.color, stroke: "var(--surface)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
