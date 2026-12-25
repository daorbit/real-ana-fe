import { useRef, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { isPlainLeftClick } from "@/app/viewTransition";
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
  onLeave,
  onDirtyChange,
}: {
  section: SettingsSection;
  onSelect: (id: SettingsSectionId) => void;
  onEscape: () => void;
  onLeave: (proceed: () => void) => void;
  onDirtyChange: DirtyReporter;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  useDialogEscape(ref, onEscape);

  const followLink = (e: MouseEvent) => {
    if (e.defaultPrevented || !isPlainLeftClick(e)) return;
    const link = (e.target as Element).closest('a[href^="/"]');
    const href = link?.getAttribute("href");
    if (!href || link?.getAttribute("target")) return;
    e.preventDefault();
    onLeave(() => navigate(href));
  };

  return (
    <div ref={ref} className={classes.columns} onClickCapture={followLink}>
      <SettingsNav active={section.id} onSelect={onSelect} onLeave={onLeave} />
      <div key={section.id} className={classes.main}>
        <ErrorBoundary variant="route" resetKey={section.id}>
          <SettingsSectionBody section={section} onDirtyChange={onDirtyChange} />
        </ErrorBoundary>
      </div>
    </div>
  );
}
