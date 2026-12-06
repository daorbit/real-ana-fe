import { RotateCw } from "lucide-react";
import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { widgetLook } from "@/features/analytics/components/homeBoard/homeWidgetLook";
import { useHomeBoard } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { HomeCardButton } from "@/features/analytics/components/homeBoard/HomeCardButton";

export function HomeWidgetRefresh({ id }: { id: WidgetId }) {
  const { refresh, busy } = useHomeBoard();
  const { label, refresh: source } = widgetLook(id);
  if (!source) return null;
  const spinning = busy(source);
  return (
    <HomeCardButton label={`Refresh ${label}`} tooltip="Refresh" busy={spinning} onClick={() => refresh(source)}>
      <RotateCw size={14} className={spinning ? "spin" : undefined} />
    </HomeCardButton>
  );
}
