import type { ReactNode } from "react";
import { Button } from "@mantine/core";
import { CloudOff, Globe, Link2Off, Lock, Link2, SearchX } from "lucide-react";
import { GoogleMark } from "@/shared/ui/GoogleMark";
import { usePermissions } from "@/features/workspace/context";
import { useSearchWidgetsConnect } from "@/features/searchConsole/widgets/searchWidgetsContext";
import { WidgetNoticeView, type WidgetNotice as Notice } from "@/shared/ui/sourceWidget/WidgetNoticeView";
import { NoticeLink as LinkAction, NoticeRetry } from "@/shared/ui/sourceWidget/NoticeButtons";
import type { SearchSource } from "@/features/searchConsole/widgets/useSearchWidgetSource";
import type { SearchFailure } from "@/features/searchConsole/widgets/useSearchWidgetData";
import { ADD_SITE_PATH } from "@/features/workspace/paths";

const SEARCH_PAGE = "/app/search-visibility";

function useConnectAction(label: string): ReactNode {
  const { canAdmin } = usePermissions();
  const ctx = useSearchWidgetsConnect();
  if (!canAdmin) return null;
  if (!ctx) return <LinkAction to={SEARCH_PAGE} label={label} />;
  return (
    <Button size="xs" variant="outline" leftSection={<GoogleMark size={13} />} loading={ctx.connecting} onClick={ctx.connect}>
      {label}
    </Button>
  );
}

export function SearchWidgetNotice({
  source,
  failure,
  empty,
  emptyTitle,
  emptyText,
  compact = false,
  onRetry,
}: {
  source?: SearchSource;
  failure?: SearchFailure | null;
  empty?: boolean;
  emptyTitle?: string;
  emptyText?: string;
  compact?: boolean;
  onRetry?: () => void;
}) {
  const { canAdmin } = usePermissions();
  const connectAction = useConnectAction("Set up");
  const reconnectAction = useConnectAction("Open setup");
  const askAdmin = "Ask a workspace admin to set it up.";

  const retry = onRetry ? <NoticeRetry onRetry={onRetry} /> : undefined;

  let notice: Notice | null = null;
  if (failure?.kind === "upgrade") {
    notice = { icon: Lock, title: "Not on your plan", text: failure.message, action: <LinkAction to="/app/billing" label="See plans" /> };
  } else if (failure) {
    notice = { icon: CloudOff, title: "Google data isn't available", text: failure.message, action: retry };
  } else if (empty) {
    notice = { icon: SearchX, title: emptyTitle ?? "No search data yet", text: emptyText ?? "New Google properties take a few days to fill in." };
  } else if (source?.kind === "connect") {
    notice = {
      icon: Link2,
      title: "Connect Google Search",
      text: canAdmin ? "See clicks, rankings and queries from Google right here." : askAdmin,
      action: connectAction,
    };
  } else if (source?.kind === "reconnect") {
    notice = {
      icon: Link2Off,
      title: "Quantalog lost access",
      text: canAdmin ? source.message || "Check that Quantalog's email still has access in Search Console." : askAdmin,
      action: reconnectAction,
      warn: true,
    };
  } else if (source?.kind === "link") {
    notice = {
      icon: Link2Off,
      title: "Link a Search property",
      text: canAdmin ? `Choose which Google property belongs to ${source.siteName}.` : askAdmin,
      action: canAdmin ? <LinkAction to={SEARCH_PAGE} label="Link property" /> : undefined,
    };
  } else if (source?.kind === "no-site") {
    notice = { icon: Globe, title: "Add a website", text: "Search data is shown per website.", action: <LinkAction to={ADD_SITE_PATH} label="Add a site" /> };
  } else if (source?.kind === "not-configured") {
    notice = { icon: SearchX, title: "Search visibility unavailable", text: "Google Search isn't set up on this deployment." };
  } else if (source?.kind === "error") {
    notice = { icon: CloudOff, title: "Couldn't check Google", text: "Search visibility status didn't load.", action: retry };
  }

  if (!notice) return null;
  return <WidgetNoticeView notice={notice} compact={compact} />;
}
