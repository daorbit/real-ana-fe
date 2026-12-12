import { num } from "@/shared/lib";

export function rateText(value: number): string {
  if (!value) return "–";
  return `${value < 10 ? value.toFixed(1) : Math.round(value)}%`;
}

export function positionText(value: number): string {
  return value ? value.toFixed(1) : "–";
}

export function countText(value: number): string {
  return value ? num(value) : "–";
}

export function shareOf(part: number, whole: number): number {
  return whole ? (part / whole) * 100 : 0;
}
