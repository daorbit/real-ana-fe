import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { pickableRow } from "@/features/googleAnalytics/board/panels/pickableRow";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export type GaTableColumn = {
  id: string;
  label: string;
  format: (value: number) => string;
};

export type GaTableRow = { key: string; label: string; values: number[] };

type Sort = { column: number; desc: boolean } | null;

export function GaDataTable({
  keyLabel,
  columns,
  rows,
  highlight,
  initialSort = null,
  onPick,
}: {
  keyLabel: string;
  columns: GaTableColumn[];
  rows: GaTableRow[];
  highlight?: string;
  initialSort?: Sort;
  onPick?: (key: string) => void;
}) {
  const [sort, setSort] = useState<Sort>(initialSort);
  const sorted = useMemo(() => {
    if (!sort) return rows;
    const factor = sort.desc ? -1 : 1;
    return [...rows].sort((a, b) => ((a.values[sort.column] ?? 0) - (b.values[sort.column] ?? 0)) * factor);
  }, [rows, sort]);

  const toggle = (column: number) =>
    setSort((current) => (current?.column === column ? { column, desc: !current.desc } : { column, desc: true }));

  return (
    <div className={classes.tableScroll}>
      <table className={classes.table}>
        <thead>
          <tr>
            <th className={classes.indexHead}>#</th>
            <th className={classes.keyHead}>{keyLabel}</th>
            {columns.map((col, i) => (
              <th
                key={col.id}
                className={classes.numHead}
                data-active={col.id === highlight || undefined}
                aria-sort={sort?.column === i ? (sort.desc ? "descending" : "ascending") : undefined}
              >
                <button type="button" className={classes.sortButton} onClick={() => toggle(i)}>
                  {sort?.column === i && (sort.desc ? <ArrowDown size={12} /> : <ArrowUp size={12} />)}
                  {col.label}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, r) => (
            <tr key={row.key} className={classes.pickRow} {...pickableRow(row.key, row.label, onPick)}>
              <td className={classes.indexCell}>{r + 1}</td>
              <td className={classes.keyCell} title={row.key}>
                <span className={classes.keyText}>{row.label}</span>
              </td>
              {columns.map((col, i) => (
                <td key={col.id} className={classes.numCell} data-active={col.id === highlight || undefined}>
                  {col.format(row.values[i] ?? 0)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
