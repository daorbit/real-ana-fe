import { useMemo } from "react";
import { Code2 } from "lucide-react";
import { isEmbeddable, type Placed, type WidgetId } from "@/features/analytics/widgetCatalog";
import { WidgetRenderer, type WidgetData } from "@/features/analytics/components/widgets/WidgetRenderer";
import { HomeGrid } from "@/features/analytics/components/homeBoard/HomeGrid";
import { HomeCardButton } from "@/features/analytics/components/homeBoard/HomeCardButton";
import { boardLayoutFrom } from "@/features/analytics/components/homeBoard/boardLayout";
import { widgetLook } from "@/features/analytics/components/homeBoard/homeWidgetLook";
import type { HomeBoardValue } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { useHomeRefresh } from "@/features/analytics/hooks/useHomeRefresh";

type Props = {
  layout: Placed[];
  data: WidgetData;
  refreshStats: () => void;
  statsBusy: boolean;
  refetchLive: () => void;
  liveBusy: boolean;
  isFresh: (id: WidgetId) => boolean;
  onEmbed?: (id: WidgetId) => void;
};

export function DashboardBoard({ layout, data, refreshStats, statsBusy, refetchLive, liveBusy, isFresh, onEmbed }: Props) {
  const { refresh, busy } = useHomeRefresh({ refreshStats, statsBusy, refetchLive, liveBusy });
  const board = useMemo(() => boardLayoutFrom(layout), [layout]);

  const value: HomeBoardValue = {
    render: (id) => <WidgetRenderer id={id} data={data} />,
    refresh,
    busy,
    fresh: isFresh,
    actions: onEmbed
      ? (id) =>
          isEmbeddable(id) && (
            <HomeCardButton label={`Embed ${widgetLook(id).label}`} tooltip="Embed" onClick={() => onEmbed(id)}>
              <Code2 size={14} />
            </HomeCardButton>
          )
      : undefined,
  };

  return <HomeGrid layout={board} value={value} />;
}
