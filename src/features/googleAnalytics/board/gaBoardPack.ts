import type { GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";

export type GaColumns = 1 | 2 | 3;

export type GaPacked = { spans: number[]; free: number };

const WIDE_BOARD = 860;
const MEDIUM_BOARD = 540;

export function columnsFor(width: number): GaColumns {
  if (!width || width >= WIDE_BOARD) return 3;
  return width >= MEDIUM_BOARD ? 2 : 1;
}

export function packBoard(sizes: GaSpan[], columns: GaColumns, fillLast: boolean): GaPacked {
  const spans: number[] = [];
  let used = 0;
  sizes.forEach((size, i) => {
    const span = Math.min(size, columns);
    if (used + span > columns) {
      spans[i - 1] += columns - used;
      used = 0;
    }
    spans.push(span);
    used = (used + span) % columns;
  });
  const free = used ? columns - used : 0;
  if (!fillLast || !free) return { spans, free };
  spans[spans.length - 1] += free;
  return { spans, free: 0 };
}
