import { changeFrom } from "@/features/analytics/lib/trafficSeries";
import { percentChange } from "@/shared/lib/metricChange";
import type { HomeDay } from "@/shared/types";

export function countriesUntil(day: HomeDay, hour: number | null): Map<string, number> {
  const counts = new Map<string, number>();
  for (const cell of day.hours) {
    if (hour !== null && cell.hour > hour) continue;
    if (!isCountry(cell.country)) continue;
    counts.set(cell.country, (counts.get(cell.country) ?? 0) + cell.visitors);
  }
  return counts;
}

export function visitorsUntil(day: HomeDay, hour: number | null): number {
  if (hour === null) return day.visitors;
  return day.hours.reduce((sum, cell) => (cell.hour <= hour ? sum + cell.visitors : sum), 0);
}

export function arrivalsByHour(day: HomeDay) {
  const hours = new Map<number, { hour: number; visitors: number; countries: HomeDay["hours"] }>();
  for (const cell of day.hours) {
    const row = hours.get(cell.hour) ?? { hour: cell.hour, visitors: 0, countries: [] };
    row.visitors += cell.visitors;
    row.countries.push(cell);
    hours.set(cell.hour, row);
  }
  for (const row of hours.values()) row.countries.sort((a, b) => b.visitors - a.visitors);
  return [...hours.values()].sort((a, b) => a.hour - b.hour);
}

export function isCountry(code: string): boolean {
  return /^[A-Z]{2}$/.test(code);
}

export function changeText(current: number, previous: number | null, inverse = false) {
  return previous === null ? null : percentChange(changeFrom(previous, current), inverse);
}
