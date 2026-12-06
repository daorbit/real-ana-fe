import { Radio } from "lucide-react";
import { StatCard } from "@/shared/ui/StatCard";
import { KpiPlaceholderCard } from "@/shared/ui/sourceWidget/KpiPlaceholderCard";
import { GaWidgetNotice } from "@/features/googleAnalytics/widgets/GaWidgetNotice";
import { useGaRealtimeData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";

const LABEL = "GA4 active now";

export function GaRealtimeWidget({ source }: { source: GaSource }) {
  const { data, loading, failure, retry } = useGaRealtimeData(source);

  if (source.kind === "ready" && data && !failure) {
    const top = data.pages[0]?.key;
    return (
      <StatCard
        icon={Radio}
        label={LABEL}
        color="green"
        value={data.activeUsers}
        live
        note={top ? `Most viewed: ${top}` : "users in the last 30 minutes"}
        hint={`Active users in the last 30 minutes, from ${source.propertyName}.`}
      />
    );
  }

  return (
    <KpiPlaceholderCard icon={Radio} label={LABEL} busy={source.kind === "loading" || loading}>
      <GaWidgetNotice compact source={source} failure={failure} onRetry={retry} />
    </KpiPlaceholderCard>
  );
}
