import { catalogItemOf, metricLabel, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaOverviewPanel } from "@/features/googleAnalytics/board/panels/GaOverviewPanel";
import { GaTimePanel } from "@/features/googleAnalytics/board/panels/GaTimePanel";
import { GaReportPanel } from "@/features/googleAnalytics/board/panels/GaReportPanel";
import { GaRealtimePanel } from "@/features/googleAnalytics/board/panels/GaRealtimePanel";
import { GaRevenuePanel } from "@/features/googleAnalytics/quantalog/GaRevenuePanel";
import { GaSearchPagesPanel } from "@/features/googleAnalytics/quantalog/GaSearchPagesPanel";

export function GaWidgetBody({ spec, onChange }: { spec: GaWidgetSpec; onChange: (spec: GaWidgetSpec) => void }) {
  const item = catalogItemOf(spec);
  if (!item) return null;
  if (item.kind === "overview") {
    return <GaOverviewPanel metric={spec.metric} onMetric={(metric) => onChange({ ...spec, metric })} />;
  }
  if (item.kind === "time") {
    return <GaTimePanel metric={spec.metric} metricName={metricLabel(item, spec.metric)} view={spec.view} />;
  }
  if (item.kind === "live") return <GaRealtimePanel item={item} view={spec.view} top={spec.top} />;
  if (item.kind === "joined") {
    return item.joined === "searchPages" ? (
      <GaSearchPagesPanel item={item} top={spec.top} />
    ) : (
      <GaRevenuePanel item={item} top={spec.top} />
    );
  }
  return <GaReportPanel item={item} metric={spec.metric} view={spec.view} top={spec.top} />;
}
