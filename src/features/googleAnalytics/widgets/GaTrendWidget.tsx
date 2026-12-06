import { TrendingUp } from "lucide-react";
import dayjs from "dayjs";
import { WidgetSkeleton } from "@/shared/ui/WidgetSkeleton";
import { GA_METRICS } from "@/features/googleAnalytics/gaMetrics";
import { GaWidgetCard } from "@/features/googleAnalytics/widgets/GaWidgetCard";
import { GaWidgetNotice } from "@/features/googleAnalytics/widgets/GaWidgetNotice";
import { GaTrendChart, GaTrendLegend } from "@/features/googleAnalytics/widgets/GaTrendChart";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import frame from "@/shared/ui/sourceWidget/sourceWidget.module.css";

const TOTALS = ["users", "sessions", "views"] as const;
const TOTAL_LABELS = { users: "Users", sessions: "Sessions", views: "Views" } as const;

export function GaTrendWidget({ source }: { source: GaSource }) {
  const { data, loading, failure, retry } = useGaOverviewData(source);
  const ready = source.kind === "ready" && data && !failure;
  const subtitle = ready
    ? `${dayjs(data.startDate).format("MMM D")} – ${dayjs(data.endDate).format("MMM D")} · ${source.propertyName}`
    : undefined;

  return (
    <GaWidgetCard icon={TrendingUp} title="Google Analytics traffic" subtitle={subtitle} propertyId={data?.propertyId}>
      {source.kind === "loading" || loading ? (
        <WidgetSkeleton bare />
      ) : !ready ? (
        <GaWidgetNotice source={source} failure={failure} onRetry={retry} />
      ) : data.daily.length === 0 ? (
        <GaWidgetNotice empty />
      ) : (
        <>
          <div className={frame.trendHead}>
            <div className={frame.trendTotals}>
              {TOTALS.map((key) => (
                <div key={key} className={frame.trendTotal}>
                  <span className={frame.trendValue}>{GA_METRICS[key].format(data.totals[key])}</span>
                  <span className={frame.trendLabel}>{TOTAL_LABELS[key]}</span>
                </div>
              ))}
            </div>
            <GaTrendLegend />
          </div>
          <div className={frame.trendChart}>
            <GaTrendChart daily={data.daily} />
          </div>
        </>
      )}
    </GaWidgetCard>
  );
}
