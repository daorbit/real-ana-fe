import dayjs from "dayjs";
import { pageName, trafficSource } from "@/features/analytics/lib/homeSources";
import type { HomeVisit } from "@/shared/types";

export function visitTime(at: string): string {
  const time = dayjs(at);
  const label = time.format("HH:mm");
  return time.isSame(dayjs(), "day") ? label : `Yesterday ${label}`;
}

export function visitedInHour(visit: HomeVisit, hour: number): boolean {
  const time = dayjs(visit.at);
  return time.isSame(dayjs(), "day") && time.hour() === hour;
}

export function visitRoute(visit: HomeVisit): string {
  return `${trafficSource(visit.source)} to ${pageName(visit.page)}`;
}
