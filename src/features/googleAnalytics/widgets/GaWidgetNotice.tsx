import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@mantine/core";
import { BarChart3, Link2, Link2Off, ListChecks, Lock, TriangleAlert } from "lucide-react";
import { usePermissions } from "@/features/workspace/context";
import { appsPath } from "@/features/integrations/lib/appsPath";
import { WidgetNoticeView, type WidgetNotice } from "@/shared/ui/sourceWidget/WidgetNoticeView";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import type { GaFailure } from "@/features/googleAnalytics/widgets/useGaWidgetData";

function LinkAction({ to, label }: { to: string; label: string }) {
  return (
    <Button component={Link} to={to} size="xs" variant="default">
      {label}
    </Button>
  );
}

function noticeFor(
  source: GaSource | undefined,
  failure: GaFailure | null | undefined,
  empty: boolean,
  canAdmin: boolean,
  retry: ReactNode,
): WidgetNotice | null {
  const askAdmin = "Ask a workspace admin to set it up.";
  const setup = (label: string) => (canAdmin ? <LinkAction to={appsPath(GA_APP_ID)} label={label} /> : undefined);

  if (failure?.kind === "upgrade") {
    return { icon: Lock, title: "Not on your plan", text: failure.message, action: <LinkAction to="/app/billing" label="See plans" /> };
  }
  if (failure) return { icon: TriangleAlert, title: "Couldn't load Google Analytics", text: failure.message, action: retry, warn: true };
  if (empty) return { icon: BarChart3, title: "No data yet", text: "Google Analytics has nothing for this period." };

  switch (source?.kind) {
    case "connect":
      return {
        icon: Link2,
        title: "Connect Google Analytics",
        text: canAdmin ? "Bring your GA4 users, sessions and top pages into Quantalog." : askAdmin,
        action: setup("Connect GA4"),
      };
    case "reconnect":
      return {
        icon: Link2Off,
        title: "Google connection lost",
        text: canAdmin ? source.message || "Sign in to Google again to keep these numbers updating." : askAdmin,
        action: setup("Reconnect"),
        warn: true,
      };
    case "choose":
      return {
        icon: ListChecks,
        title: "Pick a GA4 property",
        text: canAdmin ? "Choose which Google Analytics property these widgets show." : askAdmin,
        action: setup("Choose property"),
      };
    case "not-configured":
      return { icon: BarChart3, title: "Google Analytics unavailable", text: "Google Analytics isn't set up on this deployment." };
    case "error":
      return { icon: TriangleAlert, title: "Couldn't check Google Analytics", text: "The connection status didn't load.", warn: true };
    default:
      return null;
  }
}

export function GaWidgetNotice({
  source,
  failure,
  empty = false,
  compact = false,
  onRetry,
}: {
  source?: GaSource;
  failure?: GaFailure | null;
  empty?: boolean;
  compact?: boolean;
  onRetry?: () => void;
}) {
  const { canAdmin } = usePermissions();
  const retry = onRetry ? <Button size="xs" variant="default" onClick={onRetry}>Try again</Button> : undefined;
  const notice = noticeFor(source, failure, empty, canAdmin, retry);
  return notice ? <WidgetNoticeView notice={notice} compact={compact} /> : null;
}
