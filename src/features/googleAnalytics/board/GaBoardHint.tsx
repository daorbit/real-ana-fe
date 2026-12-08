import { Check, Lock } from "lucide-react";
import type { GaSaveState } from "@/features/googleAnalytics/board/useGaBoardLayout";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

type Props = { locked: boolean; canEdit: boolean; saveState: GaSaveState };

function hintText(locked: boolean, canEdit: boolean): string {
  if (!canEdit) return "Only editors can move or resize widgets.";
  if (locked) return "Layout locked. Unlock it to move or resize widgets.";
  return "Drag a widget by its header. Pull the gaps to resize.";
}

export function GaBoardHint({ locked, canEdit, saveState }: Props) {
  return (
    <div className={classes.hint}>
      {locked && <Lock size={13} aria-hidden />}
      <span>{hintText(locked, canEdit)}</span>
      {canEdit && saveState !== "idle" && (
        <span className={classes.saveState} data-state={saveState} aria-live="polite">
          {saveState === "saved" && <Check size={13} strokeWidth={2.6} aria-hidden />}
          {saveState === "saving" ? "Saving layout…" : "Layout saved for this workspace"}
        </span>
      )}
    </div>
  );
}
