import type { Ref } from "react";
import { UnstyledButton } from "@mantine/core";
import { Plus } from "lucide-react";
import classes from "@/features/googleAnalytics/board/grid/gaGrid.module.css";

type Props = { span: number; onClick: () => void; dropping?: boolean; ref?: Ref<HTMLButtonElement> };

export function GaAddTile({ span, onClick, dropping = false, ref }: Props) {
  return (
    <UnstyledButton ref={ref} className={classes.addTile} data-span={span} data-drop={dropping || undefined} onClick={onClick}>
      <Plus size={18} aria-hidden />
      {dropping ? "Drop it here" : "Add widget"}
    </UnstyledButton>
  );
}
