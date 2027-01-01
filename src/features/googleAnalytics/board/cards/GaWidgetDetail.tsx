import { Modal } from "@mantine/core";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import { catalogItemOf, widgetSubtitle, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import classes from "@/features/googleAnalytics/board/cards/gaWidgetDetail.module.css";

export function GaWidgetDetail({ spec, onClose }: { spec: GaWidgetSpec; onClose: () => void }) {
  const { source } = useGaBoard();
  const whole = { ...spec, top: null };
  const chart = spec.view !== "table";
  const table = Boolean(catalogItemOf(spec)?.views.includes("table"));

  return (
    <Modal
      opened
      onClose={onClose}
      size={1040}
      radius="lg"
      centered
      title={
        <span className={classes.heading}>
          <span className={classes.title}>{spec.name}</span>
          <span className={classes.sub}>{widgetSubtitle(whole, source.period)}</span>
        </span>
      }
      classNames={{ header: classes.header, body: classes.body, title: classes.titleSlot }}
    >
      {chart && (
        <div className={classes.chart}>
          <GaWidgetBody spec={whole} />
        </div>
      )}
      {table && (
        <div className={classes.table} data-alone={!chart || undefined}>
          <GaWidgetBody spec={{ ...whole, view: "table" }} />
        </div>
      )}
    </Modal>
  );
}
