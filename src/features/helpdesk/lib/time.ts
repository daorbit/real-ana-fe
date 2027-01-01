import dayjs from "dayjs";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export function timeAgo(at: number): string {
  const diff = Date.now() - at;
  if (diff < MINUTE) return "now";
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)}d`;
  return dayjs(at).format("D MMM");
}

export function clockTime(at: number): string {
  return new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function dayKey(at: number): string {
  return dayjs(at).format("YYYY-MM-DD");
}

export function dayLabel(at: number): string {
  const days = dayjs().startOf("day").diff(dayjs(at).startOf("day"), "day");
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return dayjs(at).format("ddd, D MMM");
}

export function fullDate(at: number): string {
  return dayjs(at).format("D MMM YYYY, h:mm A");
}

export function duration(ms: number): string {
  if (ms < HOUR) return `${Math.max(1, Math.round(ms / MINUTE))} min`;
  if (ms < DAY) return `${(ms / HOUR).toFixed(1).replace(/\.0$/, "")} h`;
  return `${(ms / DAY).toFixed(1).replace(/\.0$/, "")} days`;
}
