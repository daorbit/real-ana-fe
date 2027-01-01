import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { notify } from "@/shared/lib/notify";
import { GaAddTile } from "@/features/googleAnalytics/board/grid/GaAddTile";
import { GaGrid } from "@/features/googleAnalytics/board/grid/GaGrid";
import { GaViewCard } from "@/features/googleAnalytics/board/cards/GaViewCard";
import { GaWidgetDetail } from "@/features/googleAnalytics/board/cards/GaWidgetDetail";
import { GaGoals } from "@/features/googleAnalytics/board/goals/GaGoals";
import type { GaEditing } from "@/features/googleAnalytics/board/edit/useGaEditing";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import type { GaBoardEditor } from "@/features/googleAnalytics/board/useGaBoardEditor";

type Props = { editor: GaBoardEditor; editing: GaEditing; canEdit: boolean; starting: boolean };

export function GaMyBoard({ editor, editing, canEdit, starting }: Props) {
  const { widgets } = editor;
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = widgets.find((widget) => widget.id === detailId);

  const remove = (widget: GaBoardWidget, index: number) => {
    editor.remove(widget.id);
    notify.undo({
      message: `${widget.spec.name} removed`,
      onCommit: () => undefined,
      onUndo: () => editor.insert(widget, index),
    });
  };

  if (starting) return <GaGoals onReady={editor.replace} />;
  if (widgets.length === 0) {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="No widgets on this board yet"
        description="Someone who can edit this workspace can add them. The other tabs are ready to read."
        minHeight="30vh"
      />
    );
  }

  return (
    <>
      <GaGrid
        sizes={widgets.map((widget) => widget.spec.span)}
        tile={canEdit ? (span) => <GaAddTile key="add" span={span} onClick={editing.addWidgets} /> : undefined}
      >
        {({ index, span, flow }) => {
          const widget = widgets[index];
          return (
            <GaViewCard
              key={widget.id}
              spec={widget.spec}
              span={span}
              flow={flow}
              onExpand={() => setDetailId(widget.id)}
              onChange={canEdit ? () => editing.openWidget(widget.id) : undefined}
              onRemove={canEdit ? () => remove(widget, index) : undefined}
            />
          );
        }}
      </GaGrid>
      {detail && <GaWidgetDetail spec={detail.spec} onClose={() => setDetailId(null)} />}
    </>
  );
}
