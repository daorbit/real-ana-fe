import type { ReactNode } from "react";
import { Loader } from "@mantine/core";
import { ChartNoAxesColumn, CloudOff, RotateCw } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { GaWidgetNotice } from "@/features/googleAnalytics/widgets/GaWidgetNotice";
import type { GaFailure } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import classes from "@/features/googleAnalytics/board/panels/gaPanels.module.css";

type Props = {
  loading: boolean;
  failure: GaFailure | null;
  retry: () => void;
  retrying?: boolean;
  empty: boolean;
  emptyTitle?: string;
  emptyText?: string;
  children: () => ReactNode;
};

export function GaPanelState({ loading, failure, retry, retrying = false, empty, emptyTitle, emptyText, children }: Props) {
  const { source } = useGaBoard();
  if (failure?.kind === "upgrade") {
    return (
      <div className={classes.center}>
        <GaWidgetNotice source={source} failure={failure} />
      </div>
    );
  }
  if (failure) {
    return (
      <div className={classes.center}>
        <EmptyState
          compact
          icon={CloudOff}
          title="This widget isn't available right now"
          description={failure.message}
          action={{ label: "Try again", icon: RotateCw, onClick: retry, loading: retrying }}
        />
      </div>
    );
  }
  if (loading) {
    return (
      <div className={classes.center} role="status" aria-label="Loading">
        <Loader size="sm" color="var(--accent)" />
      </div>
    );
  }
  if (empty) {
    return (
      <div className={classes.center}>
        <EmptyState
          compact
          icon={ChartNoAxesColumn}
          title={emptyTitle ?? "No data for this period"}
          description={
            emptyText ??
            `Google Analytics has nothing here for ${source.period}. Try a longer date range, or refresh once new visits come in.`
          }
          action={{ label: "Refresh", icon: RotateCw, onClick: retry, loading: retrying }}
        />
      </div>
    );
  }
  return <>{children()}</>;
}
