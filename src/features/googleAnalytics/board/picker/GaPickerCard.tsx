import { UnstyledButton } from "@mantine/core";
import { Check } from "lucide-react";
import { GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaWidgetThumb } from "@/features/googleAnalytics/board/thumbs/GaWidgetThumb";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export function GaPickerCard({ item, added = false, onPick }: { item: GaCatalogItem; added?: boolean; onPick: () => void }) {
  const meta = item.kind === "overview" ? "7 numbers + chart" : item.views.map((v) => GA_VIEW_META[v].label).join(" · ");
  return (
    <UnstyledButton
      className={classes.card}
      data-added={added || undefined}
      aria-label={added ? `${item.name}, already on your board` : undefined}
      onClick={onPick}
    >
      <span className={classes.thumb}>
        <GaWidgetThumb item={item} />
        {added && (
          <span className={classes.addedTag}>
            <Check size={12} strokeWidth={2.5} />
            Already added
          </span>
        )}
      </span>
      <span className={classes.cardText}>
        <span className={classes.cardName}>{item.name}</span>
        <span className={classes.cardDesc}>{item.description}</span>
        <span className={classes.cardMeta}>{meta}</span>
      </span>
    </UnstyledButton>
  );
}
