import dayjs, { type Dayjs } from "dayjs";

export type GaRangePreset =
  | "today"
  | "yesterday"
  | "last7"
  | "last28"
  | "last30"
  | "last90"
  | "thisMonth"
  | "lastMonth"
  | "thisYear"
  | "lastYear"
  | "custom";

export type GaDateRange = { preset: GaRangePreset; start: string; end: string };

const FORMAT = "YYYY-MM-DD";

type PresetDef = { id: Exclude<GaRangePreset, "custom">; label: string; resolve: () => [Dayjs, Dayjs] };

const lastDays = (n: number): [Dayjs, Dayjs] => {
  const end = dayjs().subtract(1, "day");
  return [end.subtract(n - 1, "day"), end];
};

export const GA_RANGE_PRESETS: PresetDef[] = [
  { id: "today", label: "Today", resolve: () => [dayjs(), dayjs()] },
  { id: "yesterday", label: "Yesterday", resolve: () => [dayjs().subtract(1, "day"), dayjs().subtract(1, "day")] },
  { id: "last7", label: "Last 7 days", resolve: () => lastDays(7) },
  { id: "last28", label: "Last 28 days", resolve: () => lastDays(28) },
  { id: "last30", label: "Last 30 days", resolve: () => lastDays(30) },
  { id: "last90", label: "Last 90 days", resolve: () => lastDays(90) },
  { id: "thisMonth", label: "This month", resolve: () => [dayjs().startOf("month"), dayjs()] },
  {
    id: "lastMonth",
    label: "Last month",
    resolve: () => [dayjs().subtract(1, "month").startOf("month"), dayjs().subtract(1, "month").endOf("month")],
  },
  { id: "thisYear", label: "This year", resolve: () => [dayjs().startOf("year"), dayjs()] },
  {
    id: "lastYear",
    label: "Last year",
    resolve: () => [dayjs().subtract(1, "year").startOf("year"), dayjs().subtract(1, "year").endOf("year")],
  },
];

export function presetRange(preset: Exclude<GaRangePreset, "custom">): GaDateRange {
  const def = GA_RANGE_PRESETS.find((p) => p.id === preset) ?? GA_RANGE_PRESETS[4];
  const [start, end] = def.resolve();
  return { preset: def.id, start: start.format(FORMAT), end: end.format(FORMAT) };
}

export function customRange(start: string, end: string): GaDateRange {
  const [a, b] = start <= end ? [start, end] : [end, start];
  return { preset: "custom", start: dayjs(a).format(FORMAT), end: dayjs(b).format(FORMAT) };
}

export function rangeDays(range: Pick<GaDateRange, "start" | "end">): number {
  return dayjs(range.end).diff(dayjs(range.start), "day") + 1;
}

export function rangeDates(range: Pick<GaDateRange, "start" | "end">): string {
  const start = dayjs(range.start);
  const end = dayjs(range.end);
  if (start.isSame(end, "day")) return end.format("MMM D, YYYY");
  if (start.isSame(end, "year")) return `${start.format("MMM D")} – ${end.format("MMM D, YYYY")}`;
  return `${start.format("MMM D, YYYY")} – ${end.format("MMM D, YYYY")}`;
}

export function rangeLabel(range: GaDateRange): string {
  if (range.preset === "custom") return rangeDates(range);
  return GA_RANGE_PRESETS.find((p) => p.id === range.preset)?.label ?? rangeDates(range);
}
