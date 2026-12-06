import type { ReactNode } from "react";
import { BarChart3, CloudOff, Link2, Link2Off, ListChecks, Lock } from "lucide-react";
import { usePermissions } from "@/features/workspace/context";
import { appsPath } from "@/features/integrations/lib/appsPath";
import { WidgetNoticeView, type WidgetNotice } from "@/shared/ui/sourceWidget/WidgetNoticeView";
import { NoticeLink as LinkAction, NoticeRetry } from "@/shared/ui/sourceWidget/NoticeButtons";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import type { GaFailure } from "@/features/googleAnalytics/widgets/useGaWidgetData";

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
  if (failure) return { icon: CloudOff, title: "Google Analytics isn't available", text: failure.message, action: retry };
  if (empty) return { icon: BarChart3, title: "No data yet", text: "Google Analytics has nothing for this period." };

  switch (source?.kind) {
    case "connect":
      return {
        icon: Link2,
        title: "Connect Google Analytics",
        text: canAdmin ? "Bring your GA4 users, sessions and top pages into Quantalog." : askAdmin,
        action: setup("Set up GA4"),
      };
    case "reconnect":
      return {
        icon: Link2Off,
        title: "Quantalog lost access",
        text: canAdmin ? source.message || "Check that Quantalog's email still has Viewer access in GA4." : askAdmin,
        action: setup("Open setup"),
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
      return { icon: CloudOff, title: "Couldn't check Google Analytics", text: "The connection status didn't load.", action: retry };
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
  const retry = onRetry ? <NoticeRetry onRetry={onRetry} /> : undefined;
  const notice = noticeFor(source, failure, empty, canAdmin, retry);
  return notice ? <WidgetNoticeView notice={notice} compact={compact} /> : null;
}
