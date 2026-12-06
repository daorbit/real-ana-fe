import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { GA_AXIS_TICK } from "@/features/googleAnalytics/board/panels/GaChartTip";
import { GaMultiTip } from "@/features/googleAnalytics/board/panels/GaMultiTip";
import type { GaMultiPoint } from "@/features/googleAnalytics/board/panels/gaSeries";
import { metricTone, toneColor } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export function GaMultiLineChart({ data, metrics }: { data: GaMultiPoint[]; metrics: GaMetricKey[] }) {
  return (
    <div className={classes.chart}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 12, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={GA_AXIS_TICK} tickLine={false} axisLine={false} minTickGap={32} />
          <YAxis hide domain={[0, 105]} />
          <Tooltip
            content={<GaMultiTip metrics={metrics} />}
            cursor={{ stroke: "var(--border-strong)", strokeWidth: 1 }}
            isAnimationActive={false}
          />
          {metrics.map((key) => {
            const color = toneColor(metricTone(key));
            return (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3.5, fill: color, stroke: "var(--surface)", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
