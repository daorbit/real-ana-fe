import type { AddPanelPositionOptions, DockviewApi, IDockviewPanel } from "dockview-react";

export const ROW_UNITS = 4;

export type DockRowItem = { panel: IDockviewPanel; row: number; span: number; height: number };

export function lastRowOf(items: DockRowItem[]): number {
  return items.length ? Math.max(...items.map((item) => item.row)) : -1;
}

function rowsOf(items: DockRowItem[]): DockRowItem[][] {
  const byRow = new Map<number, DockRowItem[]>();
  for (const item of items) byRow.set(item.row, [...(byRow.get(item.row) ?? []), item]);
  return [...byRow.keys()].sort((a, b) => a - b).map((row) => byRow.get(row) ?? []);
}

function heightOf(row: DockRowItem[]): number {
  return Math.max(...row.map((item) => item.height));
}

function sizeRow(api: DockviewApi, row: DockRowItem[]) {
  if (row.length === 0) return;
  const height = heightOf(row);
  const units = row.reduce((sum, item) => sum + item.span, 0);
  const total = Math.max(units, ROW_UNITS);
  row.forEach((item) => item.panel.group.api.setSize({ width: Math.round((api.width * item.span) / total), height }));
}

export function arrangeRowItems(api: DockviewApi, items: DockRowItem[], row: number) {
  sizeRow(api, items.filter((item) => item.row === row));
}

export function arrangeAllRows(api: DockviewApi, items: DockRowItem[]) {
  rowsOf(items).forEach((row) => sizeRow(api, row));
}

export function rowHeightOf(items: DockRowItem[], row: number): number {
  const inRow = items.filter((item) => item.row === row);
  return inRow.length ? heightOf(inRow) : 0;
}

export function totalHeightOf(items: DockRowItem[], empty: number): number {
  const rows = rowsOf(items);
  return rows.length ? rows.reduce((sum, row) => sum + heightOf(row), 0) : empty;
}

export function nextSlot(items: DockRowItem[], span: number): { row: number; position?: AddPanelPositionOptions } {
  const last = lastRowOf(items);
  const inRow = items.filter((item) => item.row === last);
  const used = inRow.reduce((sum, item) => sum + item.span, 0);
  const fits = last >= 0 && span < ROW_UNITS && used + span <= ROW_UNITS;
  if (fits) return { row: last, position: { referencePanel: inRow[inRow.length - 1].panel, direction: "right" } };
  return { row: last + 1, position: items.length ? { direction: "below" } : undefined };
}
