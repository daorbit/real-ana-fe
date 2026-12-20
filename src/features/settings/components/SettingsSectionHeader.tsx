import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { DocsButton } from "@/shared/ui/DocsButton";
import type { SettingsSection } from "@/features/auth/components/settings/settingsSections";
import classes from "./SettingsSectionHeader.module.css";

export function SettingsSectionHeader({
  section,
  actions,
}: {
  section: SettingsSection;
  actions?: ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <header className={classes.header}>
      <h2 className={classes.title}>{t(section.labelKey, section.label)}</h2>
      {(actions || section.docsPath) && (
        <div className={classes.actions}>
          {actions}
          <DocsButton path={section.docsPath} register={false} />
        </div>
      )}
    </header>
  );
}
