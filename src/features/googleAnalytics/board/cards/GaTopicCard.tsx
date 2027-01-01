import { Button } from "@mantine/core";
import { Check, Plus } from "lucide-react";
import { GaCard } from "@/features/googleAnalytics/board/cards/GaCard";
import type { GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import classes from "@/features/googleAnalytics/board/cards/gaCard.module.css";

type Props = { spec: GaWidgetSpec; span: number; flow: boolean; onBoard: boolean; onAdd?: () => void };

export function GaTopicCard({ spec, span, flow, onBoard, onAdd }: Props) {
  const action = onBoard ? (
    <span className={classes.added}>
      <Check size={15} aria-hidden />
      On my board
    </span>
  ) : onAdd ? (
    <Button size="compact-sm" variant="default" leftSection={<Plus size={14} />} aria-label={`Add ${spec.name} to my board`} onClick={onAdd}>
      My board
    </Button>
  ) : null;

  return <GaCard spec={spec} span={span} flow={flow} actions={action} />;
}
