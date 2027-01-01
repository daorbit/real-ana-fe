import type { ReactNode } from "react";
import { GaBoardDnd } from "@/features/googleAnalytics/board/drag/GaBoardDnd";
import { GaEditBar } from "@/features/googleAnalytics/board/edit/GaEditBar";
import { GaEditGrid } from "@/features/googleAnalytics/board/edit/GaEditGrid";
import { GaEditList } from "@/features/googleAnalytics/board/edit/GaEditList";
import { GaSidePanel } from "@/features/googleAnalytics/board/side/GaSidePanel";
import { GaHero } from "@/features/googleAnalytics/hero/GaHero";
import type { GaEditing } from "@/features/googleAnalytics/board/edit/useGaEditing";
import type { GaBoardEditor } from "@/features/googleAnalytics/board/useGaBoardEditor";
import type { GaSaveState } from "@/features/googleAnalytics/board/useGaBoardLayout";
import classes from "@/features/googleAnalytics/board/edit/gaEdit.module.css";

type Props = {
  header: ReactNode;
  editor: GaBoardEditor;
  editing: GaEditing;
  compact: boolean;
  saveState: GaSaveState;
};

export function GaEditBoard({ header, editor, editing, compact, saveState }: Props) {
  const bar = (
    <GaEditBar
      saveState={saveState}
      canUndo={editor.canUndo}
      canClear={editor.widgets.length > 0}
      onUndo={editor.undo}
      onClear={() => editor.replace([])}
      onDone={editing.done}
      onAdd={compact ? editing.addWidgets : undefined}
    />
  );

  if (compact) {
    return (
      <>
        {header}
        {bar}
        {editor.widgets.length > 0 && (
          <GaEditList
            widgets={editor.widgets}
            onMove={editor.move}
            onSettings={editing.openWidget}
            onRemove={editor.remove}
          />
        )}
        <GaSidePanel editor={editor} editing={editing} compact />
      </>
    );
  }

  return (
    <GaBoardDnd widgets={editor.widgets} onMove={editor.move} onInsert={editing.insert}>
      <div className={classes.layout} data-editing>
        <div className={classes.main}>
          {header}
          {bar}
          <GaHero numbersOnly />
          <GaEditGrid editor={editor} editing={editing} />
        </div>
        <GaSidePanel editor={editor} editing={editing} compact={false} />
      </div>
    </GaBoardDnd>
  );
}
