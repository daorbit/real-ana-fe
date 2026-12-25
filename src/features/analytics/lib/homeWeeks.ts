import dayjs from "dayjs";

const WEEK_DAYS = 7;
const DATE_FORMAT = "YYYY-MM-DD";

export function sumOf(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export function weeksOf<T extends { date: string }>(daily: T[], endDate: string, pick: (day: T) => number) {
  const byDate = new Map(daily.map((day) => [day.date, pick(day)]));
  const end = dayjs(endDate);
  const dates = Array.from({ length: WEEK_DAYS * 2 }, (_, i) =>
    end.subtract(WEEK_DAYS * 2 - 1 - i, "day").format(DATE_FORMAT),
  );
  const values = dates.map((date) => byDate.get(date) ?? 0);
  return {
    dates: dates.slice(WEEK_DAYS),
    now: values.slice(WEEK_DAYS),
    before: values.slice(0, WEEK_DAYS),
  };
}

export function dayLabel(date: string): string {
  const day = dayjs(date);
  return day.isSame(dayjs(), "day") ? "Today" : day.format("ddd D");
}

export function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}
