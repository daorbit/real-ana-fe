import { Button } from "@mantine/core";
import { Check, Plus, Trash2, Undo2 } from "lucide-react";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";
import { confirmDelete } from "@/shared/lib/notify";
import { useDemo } from "@/features/demo/context";
import type { GaSaveState } from "@/features/googleAnalytics/board/useGaBoardLayout";
import classes from "@/features/googleAnalytics/board/edit/gaEdit.module.css";

type Props = {
  saveState: GaSaveState;
  canUndo: boolean;
  canClear: boolean;
  onUndo: () => void;
  onClear: () => void;
  onDone: () => void;
  onAdd?: () => void;
};

const SAVE_TEXT: Record<GaSaveState, string> = {
  idle: "Changes save on their own",
  saving: "Saving…",
  saved: "Saved",
};

export function GaEditBar({ saveState, canUndo, canClear, onUndo, onClear, onDone, onAdd }: Props) {
  const { demo } = useDemo();
  const clear = () =>
    confirmDelete({
      title: "Clear this board?",
      body: "All widgets come off the board. Your Google Analytics data isn't touched.",
      confirmLabel: "Clear board",
      onConfirm: onClear,
    });

  return (
    <div className={classes.bar} role="toolbar" aria-label="Edit my board">
      <div className={classes.barText}>
        <span className={classes.barTitle}>Editing my board</span>
        <span className={classes.barNote} role="status">
          {saveState === "saved" && <Check size={13} aria-hidden />}
          {demo ? "Demo changes aren't saved" : SAVE_TEXT[saveState]}
        </span>
      </div>
      {canClear && <ToolbarIconButton icon={Trash2} label="Clear board" onClick={clear} />}
      <ToolbarIconButton icon={Undo2} label="Undo" disabled={!canUndo} onClick={onUndo} />
      {onAdd && (
        <Button size="xs" variant="default" leftSection={<Plus size={14} />} onClick={onAdd}>
          Add
        </Button>
      )}
      <Button size="xs" onClick={onDone}>
        Done
      </Button>
    </div>
  );
}
