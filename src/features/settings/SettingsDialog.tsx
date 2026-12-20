import { useState } from "react";
import { Modal } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { findSettingsSection, type SettingsSectionId } from "@/features/auth/components/settings/settingsSections";
import { confirmDelete } from "@/shared/lib/notify";
import { SettingsDialogBody } from "./components/SettingsDialogBody";
import classes from "./SettingsDialog.module.css";

export default function SettingsDialog({
  section,
  onSelect,
  onClose,
}: {
  section: SettingsSectionId | null;
  onSelect: (id: SettingsSectionId) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [shown, setShown] = useState<SettingsSectionId>(section ?? "profile");
  const current = findSettingsSection(shown)!;
  const [dirty, setDirty] = useState(false);

  if (section && section !== shown) setShown(section);

  const leave = (proceed: () => void) => {
    if (!dirty) {
      proceed();
      return;
    }
    confirmDelete({
      title: "Leave without saving?",
      body: `Your ${current.label.toLowerCase()} changes haven't been saved.`,
      confirmLabel: "Leave without saving",
      onConfirm: proceed,
    });
  };

  const close = () => leave(onClose);

  return (
    <Modal
      opened={section !== null}
      onClose={close}
      closeOnEscape={false}
      title={t("settings.title", "Settings")}
      size={1040}
      padding={0}
      overlayProps={{ backgroundOpacity: 0.45, blur: 0 }}
      classNames={{
        root: classes.root,
        content: classes.content,
        header: classes.header,
        title: classes.title,
        body: classes.body,
      }}
    >
      <SettingsDialogBody
        section={current}
        onSelect={(id) => {
          if (id !== shown) leave(() => onSelect(id));
        }}
        onEscape={close}
        onNavigate={onClose}
        onLeave={(proceed) =>
          leave(() => {
            onClose();
            proceed();
          })
        }
        onDirtyChange={setDirty}
      />
    </Modal>
  );
}
