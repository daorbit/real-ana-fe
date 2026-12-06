import { UnstyledButton } from "@mantine/core";
import { GA_OVERVIEW_ICON, GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export function GaPickerCard({ item, onPick }: { item: GaCatalogItem; onPick: () => void }) {
  const Thumb = item.kind === "overview" ? GA_OVERVIEW_ICON : GA_VIEW_META[item.view].icon;
  const meta = item.kind === "overview" ? "7 numbers + chart" : item.views.map((v) => GA_VIEW_META[v].label).join(" · ");
  return (
    <UnstyledButton className={classes.card} onClick={onPick}>
      <span className={classes.thumb}>
        <Thumb size={30} strokeWidth={1.75} />
      </span>
      <span className={classes.cardText}>
        <span className={classes.cardName}>{item.name}</span>
        <span className={classes.cardDesc}>{item.description}</span>
        <span className={classes.cardMeta}>{meta}</span>
      </span>
    </UnstyledButton>
  );
}
