import type { RankTone } from "@/shared/ui/rank/tones";

export type GaTone = "blue" | "orange" | "teal" | "purple" | "pink" | "green" | "indigo";

const PALETTE: GaTone[] = ["blue", "orange", "teal", "purple", "pink", "green", "indigo"];

const RANK_TONES: Record<GaTone, RankTone> = {
  blue: "blue",
  orange: "orange",
  teal: "teal",
  purple: "violet",
  pink: "pink",
  green: "emerald",
  indigo: "indigo",
};

const METRIC_TONES: Record<string, GaTone> = {
  users: "blue",
  newUsers: "teal",
  sessions: "purple",
  views: "orange",
  engagementRate: "pink",
  avgSessionDuration: "indigo",
  keyEvents: "green",
  activeUsers: "blue",
  screenPageViews: "orange",
  averageSessionDuration: "indigo",
  eventCount: "teal",
};

export function toneColor(tone: GaTone): string {
  return `var(--metric-${tone})`;
}

export function paletteTone(index: number): GaTone {
  return PALETTE[index % PALETTE.length];
}

export function rankTone(index: number): RankTone {
  return RANK_TONES[paletteTone(index)];
}

export function metricTone(metric: string): GaTone {
  return METRIC_TONES[metric] ?? "blue";
}
