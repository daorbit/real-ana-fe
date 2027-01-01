import { GripVertical } from "lucide-react";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaWidgetThumb } from "@/features/googleAnalytics/board/thumbs/GaWidgetThumb";
import classes from "@/features/googleAnalytics/board/drag/gaDrag.module.css";

export function GaDragPreview({ name, item }: { name: string; item: GaCatalogItem }) {
  return (
    <div className={classes.preview}>
      <span className={classes.name}>
        <GripVertical size={16} aria-hidden />
        {name}
      </span>
      <span className={classes.thumb}>
        <GaWidgetThumb item={item} />
      </span>
    </div>
  );
}
