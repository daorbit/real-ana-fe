import { PanelDrawer } from "@/shared/ui/PanelDrawer";
import { GaLibrary } from "@/features/googleAnalytics/board/side/GaLibrary";
import { GaWidgetSettings } from "@/features/googleAnalytics/board/side/GaWidgetSettings";
import type { GaEditing } from "@/features/googleAnalytics/board/edit/useGaEditing";
import type { GaBoardEditor } from "@/features/googleAnalytics/board/useGaBoardEditor";
import editClasses from "@/features/googleAnalytics/board/edit/gaEdit.module.css";

type Props = { editor: GaBoardEditor; editing: GaEditing; compact: boolean };

function PanelContent({ editor, editing, compact }: Props) {
  const { panel } = editing;
  const index = panel?.kind === "widget" ? editor.widgets.findIndex((widget) => widget.id === panel.id) : -1;
  const widget = editor.widgets[index];
  if (widget) {
    return (
      <GaWidgetSettings
        key={widget.id}
        spec={widget.spec}
        index={index}
        count={editor.widgets.length}
        preview={compact}
        onSpec={(spec, group) => editor.patch(widget.id, spec, group)}
        onMove={(to) => editor.move(widget.id, to)}
        onRemove={() => {
          editor.remove(widget.id);
          editing.closePanel();
        }}
        onBack={editing.closePanel}
      />
    );
  }
  return (
    <GaLibrary
      widgets={editor.widgets}
      draggable={!compact}
      onAdd={editing.insert}
      onRemove={editor.remove}
      onBuildOwn={editing.buildOwn}
      onClose={compact ? editing.closePanel : undefined}
    />
  );
}

export function GaSidePanel(props: Props) {
  const { editing, compact } = props;
  if (compact) {
    return (
      <PanelDrawer bare opened={editing.panel !== null} onClose={editing.closePanel} ariaLabel="Widgets">
        {editing.panel && <PanelContent {...props} />}
      </PanelDrawer>
    );
  }
  return (
    <aside className={editClasses.side} aria-label="Widgets">
      <PanelContent {...props} />
    </aside>
  );
}
