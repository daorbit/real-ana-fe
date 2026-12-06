import { StatCard } from "@/shared/ui/StatCard";
import { percentDelta } from "@/shared/lib/format";
import { KpiPlaceholderCard } from "@/shared/ui/sourceWidget/KpiPlaceholderCard";
import { GA_METRICS, type GaMetricKey } from "@/features/googleAnalytics/gaMetrics";
import { GaWidgetNotice } from "@/features/googleAnalytics/widgets/GaWidgetNotice";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";

const SPARK_KEYS: Partial<Record<GaMetricKey, string>> = { users: "users", sessions: "sessions", views: "views" };

export function GaKpiWidget({ metric, source }: { metric: GaMetricKey; source: GaSource }) {
  const { data, loading, failure, retry } = useGaOverviewData(source);
  const def = GA_METRICS[metric];

  if (source.kind === "ready" && data && !failure) {
    const current = data.totals[metric];
    const previous = data.previous?.[metric];
    const hasPrevious = typeof previous === "number";
    const sparkKey = SPARK_KEYS[metric];
    return (
      <StatCard
        icon={def.icon}
        label={def.label}
        color={def.color}
        value={def.format(current)}
        delta={hasPrevious ? percentDelta(current, previous) : undefined}
        comparison={
          hasPrevious
            ? {
                previous: def.format(previous),
                previousShort: def.format(previous),
                current: def.format(current),
                label: `previous ${data.days} days`,
              }
            : undefined
        }
        note={hasPrevious ? undefined : `Last ${data.days} days`}
        spark={sparkKey ? data.daily : undefined}
        sparkKey={sparkKey}
        sparkFormat={def.format}
        hint={`${def.hint} ${source.propertyName}, last ${data.days} days.`}
      />
    );
  }

  return (
    <KpiPlaceholderCard icon={def.icon} label={def.label} busy={source.kind === "loading" || loading}>
      <GaWidgetNotice compact source={source} failure={failure} onRetry={retry} />
    </KpiPlaceholderCard>
  );
}
