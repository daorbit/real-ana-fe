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
import { useGaBoardControls } from "@/features/googleAnalytics/board/GaBoardControls";
import { GaInsights } from "@/features/googleAnalytics/insights/GaInsights";
import { GA_INSIGHT_DIMENSIONS } from "@/features/googleAnalytics/insights/gaMovers";

const LOADING_ROWS: BrickRow[] = [{ height: 160 }, { height: 380, cols: 2 }];

type Props = {
  source: GaReadySource;
  compact: boolean;
  locked: boolean;
  picker: { opened: boolean; initialWidget: string | null; editing: GaWidgetSpec | null; onClose: () => void };
  onApi: (api: DockviewApi | null) => void;
  onCount: (count: number) => void;
  onAdd: (spec: GaWidgetSpec) => void;
  onFilter?: (dimension: string, value: string) => void;
};

const INSIGHT_DIMS = GA_INSIGHT_DIMENSIONS.join(",");

export function GaBoardWorkspace({ source, compact, locked, picker, onApi, onCount, onAdd, onFilter }: Props) {
  const [boardDims, setBoardDims] = useState("");
  const [added, setAdded] = useState("");
  const [count, setCount] = useState(0);
  const [previewDim, setPreviewDim] = useState<string | null>(null);
  const layout = useGaBoardLayout(source.workspaceId);
  const { addQuestion } = useGaBoardControls();
  const dims = mergeDimensions(mergeDimensions(boardDims, INSIGHT_DIMS), previewDim);
  const reports = useGaReportsData(source, dims);
  const boardLocked = locked || !layout.canEdit;
  const value = useMemo(
    () => ({ source, reports, locked: boardLocked, filterBy: onFilter }),
    [source, reports, boardLocked, onFilter],
  );

  const countChanged = (next: number) => {
    setCount(next);
    onCount(next);
  };

  if (layout.loading) return <Bricks rows={LOADING_ROWS} />;

  return (
    <GaBoardContext.Provider value={value}>
      <GaInsights />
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
            editing={picker.editing}
            added={added}
            boardCount={count}
            onClose={picker.onClose}
            onPreview={setPreviewDim}
            onAdd={onAdd}
            onAddQuestion={addQuestion}
          />
        </>
      )}
    </GaBoardContext.Provider>
  );
}
