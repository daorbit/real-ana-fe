import { createContext, useContext, type ReactNode } from "react";
import type { WidgetId } from "@/features/analytics/widgetCatalog";
import type { RefreshSource } from "@/features/analytics/components/homeBoard/homeWidgetLook";

export type HomeBoardValue = {
  render: (id: WidgetId) => ReactNode;
  refresh: (source: RefreshSource) => void;
  busy: (source: RefreshSource) => boolean;
  actions?: (id: WidgetId) => ReactNode;
  fresh?: (id: WidgetId) => boolean;
};

export const HomeBoardContext = createContext<HomeBoardValue | null>(null);

export function useHomeBoard(): HomeBoardValue {
  const value = useContext(HomeBoardContext);
  if (!value) throw new Error("useHomeBoard needs a HomeBoardContext provider");
  return value;
}
