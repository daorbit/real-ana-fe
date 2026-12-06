import type { WidgetId } from "@/features/analytics/widgetCatalog";
import { HomeCard } from "@/features/analytics/components/homeBoard/HomeCard";

export function HomeColumn({ ids, className }: { ids: WidgetId[]; className: string }) {
  return (
    <div className={className}>
      {ids.map((id) => (
        <HomeCard key={id} id={id} />
      ))}
    </div>
  );
}
