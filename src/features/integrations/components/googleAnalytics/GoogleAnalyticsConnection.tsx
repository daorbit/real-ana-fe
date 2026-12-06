import { useCallback, useState } from "react";
import type { useGoogleAnalyticsConnection } from "../../hooks/useGoogleAnalyticsConnection";
import { useOpenRequestedApp } from "../../hooks/useOpenRequestedApp";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import { IntegrationTileCard } from "../IntegrationTileCard";
import { GoogleAnalyticsModal } from "./GoogleAnalyticsModal";

interface Props {
  workspaceId: string;
  googleAnalytics: ReturnType<typeof useGoogleAnalyticsConnection>;
  canManage: boolean;
}

export function GoogleAnalyticsConnection({ workspaceId, googleAnalytics, canManage }: Props) {
  const [open, setOpen] = useState(false);
  const { tile, status, busy } = googleAnalytics;
  const show = useCallback(() => setOpen(true), []);
  useOpenRequestedApp(GA_APP_ID, Boolean(tile), show);

  if (!tile) return null;

  const lockedReason = !canManage && !tile.connected ? "Only workspace admins can connect Google Analytics." : undefined;

  return (
    <>
      <IntegrationTileCard tile={tile} busy={busy} lockedReason={lockedReason} onOpen={show} />
      <GoogleAnalyticsModal
        opened={open}
        workspaceId={workspaceId}
        status={status}
        busy={busy}
        canManage={canManage}
        onClose={() => setOpen(false)}
        onDisconnect={() => googleAnalytics.disconnect(() => setOpen(false))}
      />
    </>
  );
}
