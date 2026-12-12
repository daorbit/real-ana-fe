import { Button } from "@mantine/core";
import { LayoutGrid, LayoutTemplate } from "lucide-react";
import type { IWatermarkPanelProps } from "dockview-react";
import { BROWSE_ALL_WIDGETS, useGaBoardControls } from "@/features/googleAnalytics/board/GaBoardControls";
import { buildDefaultBoard } from "@/features/googleAnalytics/board/gaDefaultBoard";
import { GaQuestionGrid } from "@/features/googleAnalytics/board/questions/GaQuestionGrid";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

export function GaBoardEmpty({ containerApi }: IWatermarkPanelProps) {
  const { openPicker, addQuestion } = useGaBoardControls();
  return (
    <div className={classes.empty}>
      <div className={classes.emptyHead}>
        <div className={classes.emptyCopy}>
          <h2 className={classes.emptyTitle}>What do you want to know?</h2>
          <p className={classes.emptyText}>
            Pick a question and the widgets that answer it go straight on your board. Move, resize or remove them any time.
          </p>
        </div>
        <div className={classes.emptyActions}>
          <Button variant="default" leftSection={<LayoutTemplate size={16} />} onClick={() => buildDefaultBoard(containerApi)}>
            Use the starter board
          </Button>
          <Button variant="default" leftSection={<LayoutGrid size={16} />} onClick={() => openPicker(BROWSE_ALL_WIDGETS)}>
            Browse all widgets
          </Button>
        </div>
      </div>
      <GaQuestionGrid added="" onPick={addQuestion} />
    </div>
  );
}
