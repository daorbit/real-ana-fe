import { useMemo, useState } from "react";
import type { DockviewApi } from "dockview-react";
import { Bricks } from "@/shared/ui/Bricks";
import type { BrickRow } from "@/shared/lib/brickRows";
import { useGaReportsData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { GaBoardContext, type GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";
import { mergeDimensions, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { useGaBoardLayout } from "@/features/googleAnalytics/board/useGaBoardLayout";
import { GaBoard } from "@/features/googleAnalytics/board/GaBoard";
import { GaBoardHint } from "@/features/googleAnalytics/board/GaBoardHint";
import { GaBoardStack } from "@/features/googleAnalytics/board/GaBoardStack";
import { GaWidgetPicker } from "@/features/googleAnalytics/board/picker/GaWidgetPicker";

const LOADING_ROWS: BrickRow[] = [{ height: 160 }, { height: 380, cols: 2 }];

type Props = {
  source: GaReadySource;
  compact: boolean;
  locked: boolean;
  picker: { opened: boolean; initialWidget: string | null; onClose: () => void };
  onApi: (api: DockviewApi | null) => void;
  onCount: (count: number) => void;
  onAdd: (spec: GaWidgetSpec) => void;
};

export function GaBoardWorkspace({ source, compact, locked, picker, onApi, onCount, onAdd }: Props) {
  const [boardDims, setBoardDims] = useState("");
  const [added, setAdded] = useState("");
  const [count, setCount] = useState(0);
  const [previewDim, setPreviewDim] = useState<string | null>(null);
  const layout = useGaBoardLayout(source.workspaceId);
  const reports = useGaReportsData(source, mergeDimensions(boardDims, previewDim));
  const boardLocked = locked || !layout.canEdit;
  const value = useMemo(() => ({ source, reports, locked: boardLocked }), [source, reports, boardLocked]);

  const countChanged = (next: number) => {
    setCount(next);
    onCount(next);
  };

  if (layout.loading) return <Bricks rows={LOADING_ROWS} />;

  return (
    <GaBoardContext.Provider value={value}>
      {compact ? (
        <GaBoardStack saved={layout.saved} onDims={setBoardDims} />
      ) : (
        <>
          {count > 0 && <GaBoardHint locked={boardLocked} canEdit={layout.canEdit} saveState={layout.saveState} />}
          <GaBoard
            saved={layout.saved}
            locked={boardLocked}
            onSave={layout.save}
            onApi={onApi}
            onDims={setBoardDims}
            onWidgets={setAdded}
            onCount={countChanged}
          />
          <GaWidgetPicker
            opened={picker.opened}
            initialWidget={picker.initialWidget}
            added={added}
            boardCount={count}
            onClose={picker.onClose}
            onPreview={setPreviewDim}
            onAdd={onAdd}
          />
        </>
      )}
    </GaBoardContext.Provider>
  );
}
