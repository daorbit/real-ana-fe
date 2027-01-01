import type { HTMLAttributes, Ref } from "react";
import { ActionIcon, Button, Tooltip } from "@mantine/core";
import { Check } from "lucide-react";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaWidgetThumb } from "@/features/googleAnalytics/board/thumbs/GaWidgetThumb";
import classes from "@/features/googleAnalytics/board/side/gaSide.module.css";

export type GaLibraryRowProps = { item: GaCatalogItem; added: boolean; onToggle: () => void };

type Props = GaLibraryRowProps & {
  handle?: HTMLAttributes<HTMLDivElement>;
  dragging?: boolean;
  ref?: Ref<HTMLDivElement>;
};

export function GaLibraryRow({ item, added, onToggle, handle, dragging, ref }: Props) {
  return (
    <li className={classes.row} data-dragging={dragging || undefined}>
      <div ref={ref} className={classes.pick} data-draggable={Boolean(handle) || undefined} {...handle}>
        <span className={classes.thumb}>
          <GaWidgetThumb item={item} />
        </span>
        <span className={classes.rowText}>
          <span className={classes.rowName}>{item.name}</span>
          <span className={classes.rowHint}>{item.description}</span>
        </span>
      </div>
      {added ? (
        <Tooltip label="On your board. Select to remove." withArrow openDelay={300}>
          <ActionIcon variant="subtle" size="lg" className={classes.check} aria-label={`Remove ${item.name}`} onClick={onToggle}>
            <Check size={18} />
          </ActionIcon>
        </Tooltip>
      ) : (
        <Button size="compact-sm" variant="default" aria-label={`Add ${item.name}`} onClick={onToggle}>
          Add
        </Button>
      )}
    </li>
  );
}
