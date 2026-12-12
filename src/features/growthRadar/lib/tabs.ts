export type RadarTab = "overview" | "opportunities" | "alerts" | "history" | "settings";

const RADAR_TABS: RadarTab[] = ["overview", "opportunities", "alerts", "history", "settings"];

export function defaultRadarTab(radarOn: boolean, alertsOn: boolean): RadarTab {
  return !radarOn && alertsOn ? "alerts" : "overview";
}

export function radarTabOf(value: string | null, fallback: RadarTab): RadarTab {
  return RADAR_TABS.includes(value as RadarTab) ? (value as RadarTab) : fallback;
}
