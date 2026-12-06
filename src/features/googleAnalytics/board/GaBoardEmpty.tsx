import { Button } from "@mantine/core";
import { LayoutTemplate, Plus } from "lucide-react";
import type { IWatermarkPanelProps } from "dockview-react";
import { GA_CATALOG, GA_CATALOG_BY_ID, GA_POPULAR } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { useGaBoardControls } from "@/features/googleAnalytics/board/GaBoardControls";
import { buildDefaultBoard } from "@/features/googleAnalytics/board/gaDefaultBoard";
import { GaPickerCard } from "@/features/googleAnalytics/board/picker/GaPickerCard";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

const POPULAR = GA_POPULAR.flatMap((id) => (GA_CATALOG_BY_ID[id] ? [GA_CATALOG_BY_ID[id]] : []));

export function GaBoardEmpty({ containerApi }: IWatermarkPanelProps) {
  const { openPicker } = useGaBoardControls();
  return (
    <div className={classes.empty}>
      <div className={classes.emptyHead}>
        <div className={classes.emptyCopy}>
          <h2 className={classes.emptyTitle}>Your board is empty</h2>
          <p className={classes.emptyText}>
            Add widgets from {GA_CATALOG.length} GA4 reports, show each as a table or chart, and drag them into place.
          </p>
        </div>
        <div className={classes.emptyActions}>
          <Button variant="default" leftSection={<LayoutTemplate size={16} />} onClick={() => buildDefaultBoard(containerApi)}>
            Use the starter board
          </Button>
          <Button leftSection={<Plus size={16} />} onClick={() => openPicker()}>
            Add widget
          </Button>
        </div>
      </div>
      <div className={classes.emptySection}>
        <span className={classes.emptyLabel}>Popular widgets</span>
        <div className={classes.emptyGrid}>
          {POPULAR.map((item) => (
            <GaPickerCard key={item.id} item={item} onPick={() => openPicker(item.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
