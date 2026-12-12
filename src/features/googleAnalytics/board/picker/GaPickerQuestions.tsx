import { Button } from "@mantine/core";
import { LayoutGrid } from "lucide-react";
import { GA_CATALOG } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import type { GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";
import { GaQuestionGrid } from "@/features/googleAnalytics/board/questions/GaQuestionGrid";
import { GaPickerHeader } from "@/features/googleAnalytics/board/picker/GaPickerHeader";
import { boardLine } from "@/features/googleAnalytics/board/picker/gaPickerCopy";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";
import questionClasses from "@/features/googleAnalytics/board/questions/gaQuestions.module.css";

type Props = {
  added: string;
  boardCount: number;
  onPick: (question: GaQuestion) => void;
  onBrowse: () => void;
  onClose: () => void;
};

export function GaPickerQuestions({ added, boardCount, onPick, onBrowse, onClose }: Props) {
  return (
    <div className={classes.shell}>
      <GaPickerHeader
        title="What do you want to know?"
        step="Pick a question and the widgets that answer it go on your board"
        onClose={onClose}
      />
      <div className={classes.main}>
        <GaQuestionGrid added={added} onPick={onPick} />
        <div className={questionClasses.advanced}>
          <span className={questionClasses.advancedText}>
            <span className={questionClasses.advancedTitle}>Need something specific?</span>
            <span className={questionClasses.advancedNote}>
              Pick from all {GA_CATALOG.length} widgets, or build a custom report from any GA4 dimension and metric.
            </span>
          </span>
          <Button variant="default" leftSection={<LayoutGrid size={15} />} onClick={onBrowse}>
            Browse all widgets
          </Button>
        </div>
      </div>
      <footer className={classes.footer}>
        <span className={classes.footerNote}>{boardLine(boardCount)}</span>
        <span className={classes.footerHint}>You can move, resize or remove any widget later</span>
        <Button variant="default" onClick={onClose}>
          Cancel
        </Button>
      </footer>
    </div>
  );
}
