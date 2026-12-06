import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact } from "@/shared/lib";
import { GA_AXIS_TICK, GaChartTip, type GaPoint } from "@/features/googleAnalytics/board/panels/GaChartTip";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export function GaLineChart({
  data,
  format,
  color = "var(--accent)",
}: {
  data: GaPoint[];
  format: (value: number) => string;
  color?: string;
}) {
  const withPrevious = data.some((p) => typeof p.previous === "number");
  return (
    <div className={classes.chart}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={GA_AXIS_TICK} tickLine={false} axisLine={false} minTickGap={32} />
          <YAxis tick={GA_AXIS_TICK} tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
          <Tooltip
            content={<GaChartTip format={format} />}
            cursor={{ stroke: "var(--border-strong)", strokeWidth: 1 }}
            isAnimationActive={false}
          />
          {withPrevious && (
            <Line
              type="monotone"
              dataKey="previous"
              stroke="var(--muted)"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={color}
            fillOpacity={0.14}
            dot={false}
            activeDot={{ r: 4, fill: color, stroke: "var(--surface)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
