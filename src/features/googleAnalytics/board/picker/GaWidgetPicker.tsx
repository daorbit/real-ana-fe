import { useEffect, useState } from "react";
import { Modal } from "@mantine/core";
import { GA_CATALOG_BY_ID, reportKeyOf, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { catalogItemOf, specFromCatalog, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaPickerLibrary } from "@/features/googleAnalytics/board/picker/GaPickerLibrary";
import { GaPickerSetup } from "@/features/googleAnalytics/board/picker/GaPickerSetup";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = {
  opened: boolean;
  initialWidget: string | null;
  added: string;
  boardCount: number;
  onClose: () => void;
  onPreview: (dimension: string | null) => void;
  onAdd: (spec: GaWidgetSpec) => void;
};

function initialDraft(widgetId: string | null): GaWidgetSpec | null {
  const item = widgetId ? GA_CATALOG_BY_ID[widgetId] : undefined;
  return item ? specFromCatalog(item) : null;
}

export function GaWidgetPicker({ opened, initialWidget, added, boardCount, onClose, onPreview, onAdd }: Props) {
  const [draft, setDraft] = useState<GaWidgetSpec | null>(null);

  useEffect(() => {
    if (opened) setDraft(initialDraft(initialWidget));
  }, [opened, initialWidget]);

  const draftItem = draft ? catalogItemOf(draft) : undefined;
  const dimension = draftItem?.kind === "report" ? reportKeyOf(draftItem) || null : null;
  useEffect(() => onPreview(opened ? dimension : null), [opened, dimension, onPreview]);

  const pick = (item: GaCatalogItem) => setDraft(specFromCatalog(item));
  const back = () => setDraft(null);
  const add = () => {
    if (!draft) return;
    onAdd({ ...draft, name: draft.name.trim() || (draftItem?.name ?? "Widget") });
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      withCloseButton={false}
      size={1120}
      padding={0}
      radius={12}
      centered
      aria-label={draft ? `Set up ${draftItem?.name ?? "widget"}` : "Add a widget"}
      classNames={{ content: classes.modal, body: classes.modalBody }}
    >
      {draft ? (
        <GaPickerSetup spec={draft} onChange={setDraft} onBack={back} onClose={onClose} onAdd={add} />
      ) : (
        <GaPickerLibrary added={added} boardCount={boardCount} onPick={pick} onClose={onClose} />
      )}
    </Modal>
  );
}
