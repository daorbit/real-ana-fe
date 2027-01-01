import { share } from "@/shared/lib";
import { RankList } from "@/shared/ui/rank/RankList";
import { DonutBreakdown } from "@/shared/ui/rank/DonutBreakdown";
import type { GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaColumnChart } from "@/features/googleAnalytics/board/panels/GaColumnChart";
import { GaLineChart } from "@/features/googleAnalytics/board/panels/GaLineChart";
import { rankTone } from "@/features/googleAnalytics/board/panels/gaColors";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

export type GaBreakdownRow = { key: string; label: string; value: number };

export function GaBreakdown({
  rows,
  view,
  metricLabel,
  format,
  additive,
  onPick,
}: {
  rows: GaBreakdownRow[];
  view: GaView;
  metricLabel: string;
  format: (value: number) => string;
  additive: boolean;
  onPick?: (key: string) => void;
}) {
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  if (view === "line") {
    return <GaLineChart data={rows.map((r) => ({ label: r.label, tip: r.label, value: r.value }))} format={format} />;
  }
  if (view === "columns") {
    return <GaColumnChart data={rows.map((r) => ({ label: r.label, tip: r.label, value: r.value }))} format={format} />;
  }
  if (view === "donut") {
    return (
      <div className={classes.fill}>
        <DonutBreakdown
          fill
          limit={rows.length}
          items={rows.map((r) => ({ id: r.key, label: r.label, title: r.key, value: r.value }))}
          totalLabel={metricLabel}
        />
      </div>
    );
  }
  return (
    <div className={classes.scroll}>
      <RankList
        limit={rows.length}
        onSelect={onPick}
        items={rows.map((r, i) => ({
          id: r.key,
          tone: rankTone(i),
          label: r.label,
          title: r.key,
          weight: r.value,
          value: format(r.value),
          aside: additive ? share(r.value, total) : undefined,
        }))}
      />
    </div>
  );
}
