import { UnstyledButton } from "@mantine/core";
import { Check, ChevronRight } from "lucide-react";
import { GA_OVERVIEW_ICON, GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaWidgetThumb } from "@/features/googleAnalytics/board/thumbs/GaWidgetThumb";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

function CardViews({ item }: { item: GaCatalogItem }) {
  if (item.kind === "overview") {
    return (
      <span className={classes.cardViews}>
        <GA_OVERVIEW_ICON size={14} aria-hidden />
        <span>Numbers + chart</span>
      </span>
    );
  }
  const labels = item.views.map((v) => GA_VIEW_META[v].label).join(", ");
  return (
    <span className={classes.cardViews} title={labels} aria-label={`Shows as ${labels}`}>
      {item.views.map((v) => {
        const Icon = GA_VIEW_META[v].icon;
        return <Icon key={v} size={14} aria-hidden />;
      })}
    </span>
  );
}

export function GaPickerCard({ item, added = false, onPick }: { item: GaCatalogItem; added?: boolean; onPick: () => void }) {
  return (
    <UnstyledButton
      className={classes.card}
      aria-label={added ? `${item.name}, already on your board` : undefined}
      onClick={onPick}
    >
      <span className={classes.thumb}>
        <GaWidgetThumb item={item} />
        {added && (
          <span className={classes.addedTag}>
            <Check size={11} strokeWidth={2.6} />
            On board
          </span>
        )}
      </span>
      <span className={classes.cardText}>
        <span className={classes.cardName}>{item.name}</span>
        <span className={classes.cardDesc}>{item.description}</span>
        <span className={classes.cardFoot}>
          <CardViews item={item} />
          <span className={classes.cardCta}>
            Set up
            <ChevronRight size={14} aria-hidden />
          </span>
        </span>
      </span>
    </UnstyledButton>
  );
}
