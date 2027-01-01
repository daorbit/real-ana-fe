import { GaGrid } from "@/features/googleAnalytics/board/grid/GaGrid";
import { GaDropArea } from "@/features/googleAnalytics/board/drag/GaDropArea";
import { GaDropTile } from "@/features/googleAnalytics/board/drag/GaDropTile";
import { GA_LIBRARY_SEARCH_ID } from "@/features/googleAnalytics/board/side/GaLibrary";
import { GaEditCard } from "@/features/googleAnalytics/board/cards/GaEditCard";
import type { GaEditing } from "@/features/googleAnalytics/board/edit/useGaEditing";
import type { GaBoardEditor } from "@/features/googleAnalytics/board/useGaBoardEditor";

export function GaEditGrid({ editor, editing }: { editor: GaBoardEditor; editing: GaEditing }) {
  const { widgets } = editor;
  const openLibrary = () => {
    editing.closePanel();
    requestAnimationFrame(() => document.getElementById(GA_LIBRARY_SEARCH_ID)?.focus());
  };
  const ringId = editing.selectedId ?? editing.freshId;
  return (
    <GaDropArea>
      <GaGrid
        sizes={widgets.map((widget) => widget.spec.span)}
        tile={(span) => <GaDropTile key="add" span={span} onClick={openLibrary} />}
        tileBelow
      >
        {({ index, span, flow }) => {
          const widget = widgets[index];
          return (
            <GaEditCard
              key={widget.id}
              widget={widget}
              span={span}
              flow={flow}
              ring={widget.id === ringId}
              onSettings={() => editing.openWidget(widget.id)}
              onRemove={() => editor.remove(widget.id)}
              onSpec={(spec) => editor.patch(widget.id, spec)}
            />
          );
        }}
      </GaGrid>
    </GaDropArea>
  );
}
