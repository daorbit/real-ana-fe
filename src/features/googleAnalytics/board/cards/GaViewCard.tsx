import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaRefreshButton } from "@/features/googleAnalytics/board/GaRefreshButton";
import { catalogItemOf, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { reportKeyOf } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaCard } from "@/features/googleAnalytics/board/cards/GaCard";
import { GaCardMenu } from "@/features/googleAnalytics/board/cards/GaCardMenu";
import { downloadReportCsv } from "@/features/googleAnalytics/download/gaWidgetCsv";

type Props = {
  spec: GaWidgetSpec;
  span: number;
  flow: boolean;
  onExpand: () => void;
  onChange?: () => void;
  onRemove?: () => void;
};

export function GaViewCard({ spec, span, flow, onExpand, onChange, onRemove }: Props) {
  const { source, reports } = useGaBoard();
  const item = catalogItemOf(spec);
  const report = item?.kind === "report" ? reports.data?.reports[reportKeyOf(item)] : undefined;
  const onDownload =
    item && report?.rows.length ? () => downloadReportCsv(spec.name, item, report, source.period) : undefined;

  return (
    <GaCard
      spec={spec}
      span={span}
      flow={flow}
      actions={
        <>
          <GaRefreshButton spec={spec} />
          <GaCardMenu name={spec.name} onExpand={onExpand} onChange={onChange} onDownload={onDownload} onRemove={onRemove} />
        </>
      }
    />
  );
}
