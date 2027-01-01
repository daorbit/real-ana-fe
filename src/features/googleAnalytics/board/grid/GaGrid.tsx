import type { ReactNode } from "react";
import { useElementSize } from "@mantine/hooks";
import { columnsFor, packBoard } from "@/features/googleAnalytics/board/gaBoardPack";
import type { GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/grid/gaGrid.module.css";

export type GaCell = { index: number; span: number; flow: boolean };

type Props = {
  sizes: GaSpan[];
  tile?: (span: number) => ReactNode;
  tileBelow?: boolean;
  children: (cell: GaCell) => ReactNode;
};

export function GaGrid({ sizes, tile, tileBelow = false, children }: Props) {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const columns = columnsFor(width);
  const { spans, free } = packBoard(sizes, columns, !tile);
  const below = tile && free === 0 && tileBelow;

  return (
    <>
      <div ref={ref} className={classes.grid} data-columns={columns}>
        {spans.map((span, index) => children({ index, span, flow: columns === 1 }))}
        {tile && free > 0 && tile(free)}
      </div>
      {below && <div className={classes.below}>{tile(columns)}</div>}
    </>
  );
}
