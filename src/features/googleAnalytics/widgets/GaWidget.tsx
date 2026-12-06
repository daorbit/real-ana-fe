import { GaKpiWidget } from "@/features/googleAnalytics/widgets/GaKpiWidget";
import { GaTrendWidget } from "@/features/googleAnalytics/widgets/GaTrendWidget";
import { GaListWidget, type GaListKind } from "@/features/googleAnalytics/widgets/GaListWidget";
import { GaRealtimeWidget } from "@/features/googleAnalytics/widgets/GaRealtimeWidget";
import { useGaWidgetSource, type GaSourceInput } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import type { GaMetricKey } from "@/features/googleAnalytics/gaMetrics";

const KPI: Record<string, GaMetricKey> = {
  gaUsers: "users",
  gaNewUsers: "newUsers",
  gaSessions: "sessions",
  gaViews: "views",
  gaEngagement: "engagementRate",
  gaAvgSession: "avgSessionDuration",
  gaKeyEventTotal: "keyEvents",
};

const LISTS: Record<string, GaListKind> = {
  gaPages: "pages",
  gaChannels: "channels",
  gaCountries: "countries",
  gaDevices: "devices",
  gaKeyEvents: "keyEvents",
};

export function GaWidget({ id, ...input }: GaSourceInput & { id: string }) {
  const source = useGaWidgetSource(input);

  if (KPI[id]) return <GaKpiWidget metric={KPI[id]} source={source} />;
  if (LISTS[id]) return <GaListWidget kind={LISTS[id]} source={source} />;
  if (id === "gaTrend") return <GaTrendWidget source={source} />;
  if (id === "gaRealtime") return <GaRealtimeWidget source={source} />;
  return null;
}
