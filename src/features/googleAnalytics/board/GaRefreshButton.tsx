import { ActionIcon, Tooltip } from "@mantine/core";
import { RotateCw } from "lucide-react";
import { useGaOverviewData, useGaRealtimeData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { catalogItemOf, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

type Refresh = { fetching: boolean; retry: () => void };

function RefreshIcon({ name, fetching, retry }: Refresh & { name: string }) {
  return (
    <Tooltip label="Refresh" withArrow openDelay={300}>
      <ActionIcon
        size="sm"
        variant="subtle"
        className={classes.iconButton}
        aria-label={`Refresh ${name}`}
        loading={fetching}
        loaderProps={{ size: 12 }}
        onClick={retry}
      >
        <RotateCw size={14} />
      </ActionIcon>
    </Tooltip>
  );
}

function OverviewRefresh({ name }: { name: string }) {
  const { source } = useGaBoard();
  const { fetching, retry } = useGaOverviewData(source);
  return <RefreshIcon name={name} fetching={fetching} retry={retry} />;
}

function RealtimeRefresh({ name }: { name: string }) {
  const { source } = useGaBoard();
  const { fetching, retry } = useGaRealtimeData(source);
  return <RefreshIcon name={name} fetching={fetching} retry={retry} />;
}

function ReportsRefresh({ name }: { name: string }) {
  const { reports } = useGaBoard();
  return <RefreshIcon name={name} fetching={reports.fetching} retry={reports.retry} />;
}

export function GaRefreshButton({ spec }: { spec: GaWidgetSpec }) {
  const kind = catalogItemOf(spec)?.kind;
  if (!kind) return null;
  if (kind === "overview" || kind === "time") return <OverviewRefresh name={spec.name} />;
  if (kind === "live") return <RealtimeRefresh name={spec.name} />;
  return <ReportsRefresh name={spec.name} />;
}
