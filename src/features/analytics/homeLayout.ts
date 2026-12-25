import type { WidgetId } from "@/features/analytics/widgetCatalog";

export type HomeLayout = {
  metrics: WidgetId[];
  main: WidgetId[];
  side: WidgetId[];
};
