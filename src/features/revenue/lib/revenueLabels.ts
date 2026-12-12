import type { RevenueDays, RevenueDimension } from "../types";

export const RANGE_OPTIONS: { value: `${RevenueDays}`; label: string }[] = [
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "12 months" },
];

export const DIMENSION_TABS: { id: RevenueDimension; label: string; column: string }[] = [
  { id: "channels", label: "Channels", column: "Channel" },
  { id: "campaigns", label: "Campaigns", column: "Campaign" },
  { id: "pages", label: "Landing pages", column: "Page" },
];

export function isRevenueDays(value: string | null): value is `${RevenueDays}` {
  return RANGE_OPTIONS.some((option) => option.value === value);
}

export function rate(part: number, whole: number): string {
  if (!whole) return "–";
  return `${Math.round((part / whole) * 100)}%`;
}
