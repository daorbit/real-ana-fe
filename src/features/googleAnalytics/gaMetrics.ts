import { Activity, Clock, Eye, Flag, MousePointerClick, UserPlus, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { compact, duration, num, ratio } from "@/shared/lib";
import type { GoogleAnalyticsTotals } from "@/shared/types";

export type GaMetricKey = keyof GoogleAnalyticsTotals;

export type GaMetricDef = {
  key: GaMetricKey;
  label: string;
  icon: LucideIcon;
  color: string;
  hint: string;
  format: (value: number) => string;
};

const count = (value: number) => (value >= 10_000 ? compact(value) : num(Math.round(value)));

export const GA_METRICS: Record<GaMetricKey, GaMetricDef> = {
  users: {
    key: "users",
    label: "GA4 users",
    icon: Users,
    color: "blue",
    hint: "Active users counted by Google Analytics.",
    format: count,
  },
  newUsers: {
    key: "newUsers",
    label: "GA4 new users",
    icon: UserPlus,
    color: "teal",
    hint: "People Google Analytics saw for the first time.",
    format: count,
  },
  sessions: {
    key: "sessions",
    label: "GA4 sessions",
    icon: MousePointerClick,
    color: "violet",
    hint: "Sessions counted by Google Analytics.",
    format: count,
  },
  views: {
    key: "views",
    label: "GA4 views",
    icon: Eye,
    color: "emerald",
    hint: "Pages and app screens viewed, from Google Analytics.",
    format: count,
  },
  engagementRate: {
    key: "engagementRate",
    label: "GA4 engagement rate",
    icon: Activity,
    color: "amber",
    hint: "Share of sessions that lasted over 10 seconds, had a key event or viewed 2+ pages.",
    format: ratio,
  },
  avgSessionDuration: {
    key: "avgSessionDuration",
    label: "GA4 avg. session",
    icon: Clock,
    color: "cyan",
    hint: "Average session length in Google Analytics.",
    format: (seconds) => duration(seconds * 1000),
  },
  keyEvents: {
    key: "keyEvents",
    label: "GA4 key events",
    icon: Flag,
    color: "orange",
    hint: "Events you marked as key events (conversions) in Google Analytics.",
    format: count,
  },
};

const PLAIN_NAMES: Record<GaMetricKey, string> = {
  users: "Visitors",
  newUsers: "New visitors",
  sessions: "Visits",
  views: "Page views",
  engagementRate: "Engagement rate",
  avgSessionDuration: "Time on site",
  keyEvents: "Key events",
};

export function gaMetricName(key: GaMetricKey): string {
  return PLAIN_NAMES[key];
}

export function gaDaysFor(range: string | undefined): number {
  if (range === "90d") return 90;
  return range === "30d" ? 30 : 7;
}
