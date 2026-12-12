import { useEffect, useState } from "react";
import { Modal } from "@mantine/core";
import { useDebouncedValue, useMediaQuery } from "@mantine/hooks";
import { GA_CATALOG_BY_ID, needsReport, reportKeyOf, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { catalogItemOf, specFromCatalog, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaPickerLibrary } from "@/features/googleAnalytics/board/picker/GaPickerLibrary";
import { GaPickerSetup } from "@/features/googleAnalytics/board/picker/GaPickerSetup";
import { GaPickerQuestions } from "@/features/googleAnalytics/board/picker/GaPickerQuestions";
import type { GaQuestion } from "@/features/googleAnalytics/board/questions/gaQuestions";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

const PREVIEW_DELAY_MS = 600;

type Props = {
  opened: boolean;
  initialWidget: string | null;
  editing: GaWidgetSpec | null;
  added: string;
  boardCount: number;
  onClose: () => void;
  onPreview: (dimension: string | null) => void;
  onAdd: (spec: GaWidgetSpec) => void;
  onAddQuestion: (question: GaQuestion) => void;
};

type Screen = "questions" | "library";

function initialDraft(widgetId: string | null, editing: GaWidgetSpec | null): GaWidgetSpec | null {
  if (editing) return editing;
  const item = widgetId ? GA_CATALOG_BY_ID[widgetId] : undefined;
  return item ? specFromCatalog(item) : null;
}

export function GaWidgetPicker({
  opened,
  initialWidget,
  editing,
  added,
  boardCount,
  onClose,
  onPreview,
  onAdd,
  onAddQuestion,
}: Props) {
  const [draft, setDraft] = useState<GaWidgetSpec | null>(null);
  const [screen, setScreen] = useState<Screen>("questions");
  const phone = useMediaQuery("(max-width: 48em)") ?? false;

  useEffect(() => {
    if (!opened) return;
    setDraft(initialDraft(initialWidget, editing));
    setScreen(initialWidget ? "library" : "questions");
  }, [opened, initialWidget, editing]);

  const draftItem = draft ? catalogItemOf(draft) : undefined;
  const dimension = draftItem && needsReport(draftItem) ? reportKeyOf(draftItem) : null;
  const [settled] = useDebouncedValue(dimension, PREVIEW_DELAY_MS);
  const previewKey = draftItem?.custom ? settled : dimension;
  useEffect(() => onPreview(opened ? previewKey : null), [opened, previewKey, onPreview]);

  const pick = (item: GaCatalogItem) => setDraft(specFromCatalog(item));
  const back = () => (editing ? onClose() : setDraft(null));
  const add = () => {
    if (!draft) return;
    onAdd({ ...draft, name: draft.name.trim() || (draftItem?.name ?? "Widget") });
    onClose();
  };
  const addQuestion = (question: GaQuestion) => {
    onAddQuestion(question);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      withCloseButton={false}
      size={1320}
      padding={0}
      radius={phone ? 0 : 12}
      fullScreen={phone}
      centered
      aria-label={draft ? `Set up ${draftItem?.name ?? "widget"}` : screen === "questions" ? "What do you want to know?" : "Add a widget"}
      classNames={{ content: classes.modal, body: classes.modalBody }}
    >
      {draft ? (
        <GaPickerSetup
          spec={draft}
          editing={Boolean(editing)}
          onChange={setDraft}
          onBack={back}
          onClose={onClose}
          onAdd={add}
        />
      ) : screen === "questions" ? (
        <GaPickerQuestions
          added={added}
          boardCount={boardCount}
          onPick={addQuestion}
          onBrowse={() => setScreen("library")}
          onClose={onClose}
        />
      ) : (
        <GaPickerLibrary
          added={added}
          boardCount={boardCount}
          onPick={pick}
          onBack={() => setScreen("questions")}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}
