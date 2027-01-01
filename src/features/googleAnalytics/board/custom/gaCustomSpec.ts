import { GA_CATALOG_BY_ID } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { withCustom, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { customReportName } from "@/features/googleAnalytics/board/custom/gaStarterReports";
import type { GaCustomReport } from "@/features/googleAnalytics/lib/gaCustomReport";

export function withCustomNamed(spec: GaWidgetSpec, custom: GaCustomReport): GaWidgetSpec {
  const fallback = GA_CATALOG_BY_ID[spec.widget]?.name ?? "Your own widget";
  const name = spec.name.trim();
  const automatic = !name || name === fallback || name === customReportName(spec.custom);
  const next = withCustom({ ...spec, metric: null }, custom);
  return automatic ? { ...next, name: customReportName(custom) ?? fallback } : next;
}
