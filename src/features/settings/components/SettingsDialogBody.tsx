import { useRef, type MouseEvent } from "react";
import { ErrorBoundary } from "@/shared/ui/ErrorBoundary";
import type { SettingsSection, SettingsSectionId } from "@/features/auth/components/settings/settingsSections";
import { useDialogEscape } from "../hooks/useDialogEscape";
import type { DirtyReporter } from "../hooks/useReportDirty";
import { SettingsNav } from "./SettingsNav";
import { SettingsSectionBody } from "./SettingsSectionBody";
import classes from "../SettingsDialog.module.css";

export function SettingsDialogBody({
  section,
  onSelect,
  onEscape,
  onNavigate,
  onLeave,
  onDirtyChange,
}: {
  section: SettingsSection;
  onSelect: (id: SettingsSectionId) => void;
  onEscape: () => void;
  onNavigate: () => void;
  onLeave: (proceed: () => void) => void;
  onDirtyChange: DirtyReporter;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogEscape(ref, onEscape);

  const closeOnLink = (e: MouseEvent) => {
    const link = (e.target as Element).closest('a[href^="/"]');
    if (link && !link.getAttribute("target") && !e.metaKey && !e.ctrlKey && !e.shiftKey) onNavigate();
  };

  return (
    <div ref={ref} className={classes.columns} onClick={closeOnLink}>
      <SettingsNav active={section.id} onSelect={onSelect} onLeave={onLeave} />
      <div key={section.id} className={classes.main}>
        <ErrorBoundary variant="route" resetKey={section.id}>
          <SettingsSectionBody section={section} onDirtyChange={onDirtyChange} />
        </ErrorBoundary>
      </div>
    </div>
  );
}
