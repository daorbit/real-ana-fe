import dayjs from "dayjs";
import type { HomeWeek } from "@/shared/types";
import { hourLabel } from "@/features/analytics/lib/homeWeeks";

const HOURS_PER_CELL = 2;
const CELLS_PER_DAY = 24 / HOURS_PER_CELL;
const LEVELS = 4;

export type BusyDay = { date: string; name: string; cells: { label: string; count: number; level: number }[] };

export function cellHours(cell: number): string {
  const from = cell * HOURS_PER_CELL;
  return `${hourLabel(from)} to ${hourLabel((from + HOURS_PER_CELL) % 24)}`;
}

export function busyDays(week: HomeWeek): { days: BusyDay[]; busiest: string | null } {
  const counts = week.days.map(({ date }) => {
    const weekday = dayjs(date).day();
    const cells = Array.from({ length: CELLS_PER_DAY }, () => 0);
    for (const { day, hour, count } of week.hours) {
      if (day === weekday) cells[Math.floor(hour / HOURS_PER_CELL)] += count;
    }
    return cells;
  });
  const highest = Math.max(0, ...counts.flat());
  const levelOf = (count: number) => (count ? Math.min(LEVELS, Math.floor(((count - 1) / highest) * LEVELS) + 1) : 0);
  const totals = Array.from({ length: CELLS_PER_DAY }, (_, cell) =>
    counts.reduce((sum, cells) => sum + cells[cell], 0),
  );

  return {
    days: week.days.map(({ date }, i) => {
      const name = dayjs(date).format("ddd");
      return {
        date,
        name,
        cells: counts[i].map((count, cell) => ({
          label: `${name} ${cellHours(cell)}: ${count}`,
          count,
          level: levelOf(count),
        })),
      };
    }),
    busiest: highest ? cellHours(totals.indexOf(Math.max(...totals))) : null,
  };
}
