import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { compact } from "@/shared/lib";
import { GA_AXIS_TICK, GaChartTip, type GaPoint } from "@/features/googleAnalytics/board/panels/GaChartTip";
import { paletteTone, toneColor } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export function GaColumnChart({
  data,
  format,
  color,
}: {
  data: GaPoint[];
  format: (value: number) => string;
  color?: string;
}) {
  return (
    <div className={classes.chart}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={GA_AXIS_TICK} tickLine={false} axisLine={false} minTickGap={8} />
          <YAxis tick={GA_AXIS_TICK} tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
          <Tooltip content={<GaChartTip format={format} />} cursor={{ fill: "var(--surface-2)" }} isAnimationActive={false} />
          <Bar dataKey="value" fill={color ?? toneColor("blue")} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}>
            {!color && data.map((point, i) => <Cell key={`${i}-${point.label}`}fill={toneColor(paletteTone(i))} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
