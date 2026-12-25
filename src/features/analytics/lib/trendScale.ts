import type { HomeTrend } from "@/features/analytics/lib/homeTrends";

const HEADROOM = 1.08;
const MAX_STEPS = 4;
const SECOND = 1000;
const TIME_UNITS = [5, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200].map((seconds) => seconds * SECOND);
const PERCENT_UNITS = [1, 2, 5, 10, 25];
const COUNT_STEPS = [1, 2, 2.5, 5];
const TOP_GAP = 10;
const BOTTOM_GAP = 26;
const SIDE_GAP = 14;
const RIGHT_GAP = 16;
const AXIS_WIDTH = 40;
const TIME_AXIS_WIDTH = 58;

function countUnit(highest: number): number {
  for (let power = 1; ; power *= 10) {
    const unit = COUNT_STEPS.map((step) => step * power).find(
      (step) => Number.isInteger(step) && highest / step <= MAX_STEPS,
    );
    if (unit) return unit;
  }
}

function unitFor(highest: number, scale: HomeTrend["scale"]): number {
  if (scale === "count") return countUnit(highest);
  const units = scale === "time" ? TIME_UNITS : PERCENT_UNITS;
  return units.find((unit) => highest / unit <= MAX_STEPS) ?? units[units.length - 1];
}

export function trendScale(trend: HomeTrend, width: number, height: number) {
  const peak = Math.max(0, ...trend.now, ...(trend.before ?? [])) * HEADROOM;
  const highest = trend.scale === "percent" ? Math.min(100, peak) : peak;
  const unit = unitFor(highest, trend.scale);
  const top = Math.max(unit, Math.ceil(highest / unit) * unit);
  const axis = trend.scale === "time" ? TIME_AXIS_WIDTH : AXIS_WIDTH;
  const bottom = height - BOTTOM_GAP;
  const start = axis + SIDE_GAP;
  const step = (width - start - RIGHT_GAP) / Math.max(1, trend.now.length - 1);

  const x = (index: number) => start + index * step;
  const y = (value: number) => bottom - (value / top) * (bottom - TOP_GAP);
  const line = (values: number[]) =>
    values.map((value, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(value).toFixed(1)}`).join("");
  const area = (values: number[]) => `${line(values)}L${x(values.length - 1)} ${bottom}L${start} ${bottom}z`;
  const nearest = (position: number) =>
    Math.max(0, Math.min(trend.now.length - 1, Math.round((position - start) / step)));
  const ticks = Array.from({ length: Math.round(top / unit) + 1 }, (_, i) => i * unit);

  return { axis, bottom, ticks, x, y, line, area, nearest };
}
