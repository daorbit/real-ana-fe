import { GA_OVERVIEW_ICON, GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { Thumb } from "@/features/googleAnalytics/board/thumbs/gaThumbParts";
import { TRAFFIC_THUMBS } from "@/features/googleAnalytics/board/thumbs/gaThumbsTraffic";
import { CONTENT_THUMBS } from "@/features/googleAnalytics/board/thumbs/gaThumbsContent";
import { ADS_THUMBS } from "@/features/googleAnalytics/board/thumbs/gaThumbsAds";
import { AUDIENCE_THUMBS } from "@/features/googleAnalytics/board/thumbs/gaThumbsAudience";

const SCENES = { ...TRAFFIC_THUMBS, ...CONTENT_THUMBS, ...ADS_THUMBS, ...AUDIENCE_THUMBS };

export function GaWidgetThumb({ item }: { item: GaCatalogItem }) {
  const Scene = SCENES[item.id];
  if (Scene) {
    return (
      <Thumb label={item.name}>
        <Scene />
      </Thumb>
    );
  }
  const Icon = item.kind === "overview" ? GA_OVERVIEW_ICON : GA_VIEW_META[item.view].icon;
  return <Icon size={30} strokeWidth={1.75} />;
}
