import { useMemo, useState } from "react";
import type { DockviewApi } from "dockview-react";
import { useGaReportsData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { GaBoardContext, type GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";
import { mergeDimensions, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaBoard } from "@/features/googleAnalytics/board/GaBoard";
import { GaBoardStack } from "@/features/googleAnalytics/board/GaBoardStack";
import { GaWidgetPicker } from "@/features/googleAnalytics/board/picker/GaWidgetPicker";

type Props = {
  source: GaReadySource;
  compact: boolean;
  picker: { opened: boolean; initialWidget: string | null; onClose: () => void };
  onApi: (api: DockviewApi | null) => void;
  onCount: (count: number) => void;
  onAdd: (spec: GaWidgetSpec) => void;
};

export function GaBoardWorkspace({ source, compact, picker, onApi, onCount, onAdd }: Props) {
  const [boardDims, setBoardDims] = useState("");
  const [added, setAdded] = useState("");
  const [previewDim, setPreviewDim] = useState<string | null>(null);
  const reports = useGaReportsData(source, mergeDimensions(boardDims, previewDim));
  const value = useMemo(() => ({ source, reports }), [source, reports]);

  return (
    <GaBoardContext.Provider value={value}>
      {compact ? (
        <GaBoardStack onDims={setBoardDims} />
      ) : (
        <>
          <GaBoard onApi={onApi} onDims={setBoardDims} onWidgets={setAdded} onCount={onCount} />
          <GaWidgetPicker
            opened={picker.opened}
            initialWidget={picker.initialWidget}
            added={added}
            onClose={picker.onClose}
            onPreview={setPreviewDim}
            onAdd={onAdd}
          />
        </>
      )}
    </GaBoardContext.Provider>
  );
}
