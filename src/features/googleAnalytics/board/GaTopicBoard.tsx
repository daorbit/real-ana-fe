import { GaGrid } from "@/features/googleAnalytics/board/grid/GaGrid";
import { GaTopicCard } from "@/features/googleAnalytics/board/cards/GaTopicCard";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

type Props = { specs: GaWidgetSpec[]; onBoard: Set<string>; onAdd?: (spec: GaWidgetSpec) => void };

export function GaTopicBoard({ specs, onBoard, onAdd }: Props) {
  return (
    <GaGrid sizes={specs.map((spec) => spec.span)}>
      {({ index, span, flow }) => {
        const spec = specs[index];
        return (
          <GaTopicCard
            key={spec.widget}
            spec={spec}
            span={span}
            flow={flow}
            onBoard={onBoard.has(spec.widget)}
            onAdd={onAdd ? () => onAdd(spec) : undefined}
          />
        );
      }}
    </GaGrid>
  );
}
