import { useEffect, useState } from "react";
import { ActionIcon, Button, Modal } from "@mantine/core";
import { ArrowLeft, Plus } from "lucide-react";
import { GA_CATALOG_BY_ID, reportKeyOf, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { catalogItemOf, specFromCatalog, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaPickerLibrary } from "@/features/googleAnalytics/board/picker/GaPickerLibrary";
import { GaPickerSetup } from "@/features/googleAnalytics/board/picker/GaPickerSetup";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = {
  opened: boolean;
  initialWidget: string | null;
  added: string;
  onClose: () => void;
  onPreview: (dimension: string | null) => void;
  onAdd: (spec: GaWidgetSpec) => void;
};

function initialDraft(widgetId: string | null): GaWidgetSpec | null {
  const item = widgetId ? GA_CATALOG_BY_ID[widgetId] : undefined;
  return item ? specFromCatalog(item) : null;
}

export function GaWidgetPicker({ opened, initialWidget, added, onClose, onPreview, onAdd }: Props) {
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
    const item = catalogItemOf(draft);
    onAdd({ ...draft, name: draft.name.trim() || (item?.name ?? "Widget") });
    onClose();
  };

  const title = draft ? (
    <span className={classes.titleRow}>
      <ActionIcon variant="subtle" size="md" className={classes.back} aria-label="Back to widgets" onClick={back}>
        <ArrowLeft size={18} />
      </ActionIcon>
      <span className={classes.titleText}>
        <span className={classes.title}>Set up {catalogItemOf(draft)?.name}</span>
        <span className={classes.step}>Step 2 of 2 · Choose what it shows and how</span>
      </span>
    </span>
  ) : (
    <span className={classes.titleText}>
      <span className={classes.title}>Add a widget</span>
      <span className={classes.step}>Step 1 of 2 · Pick what you want to see</span>
    </span>
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={title}
      size={1240}
      padding={0}
      centered
      classNames={{ header: classes.modalHeader, title: classes.modalTitle, body: classes.modalBody }}
    >
      {draft ? (
        <>
          <GaPickerSetup spec={draft} onChange={setDraft} />
          <footer className={classes.footer}>
            <Button variant="default" onClick={back}>
              Back
            </Button>
            <Button leftSection={<Plus size={16} />} onClick={add}>
              Add to board
            </Button>
          </footer>
        </>
      ) : (
        <GaPickerLibrary added={added} onPick={pick} />
      )}
    </Modal>
  );
}
