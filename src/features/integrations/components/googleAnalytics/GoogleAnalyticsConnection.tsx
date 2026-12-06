import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { useGoogleAnalyticsConnection } from "../../hooks/useGoogleAnalyticsConnection";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import { IntegrationTileCard } from "../IntegrationTileCard";
import { GoogleAnalyticsModal } from "./GoogleAnalyticsModal";

interface Props {
  workspaceId: string;
  googleAnalytics: ReturnType<typeof useGoogleAnalyticsConnection>;
  canManage: boolean;
}

export function GoogleAnalyticsConnection({ workspaceId, googleAnalytics, canManage }: Props) {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const { tile, status, busy } = googleAnalytics;
  const requested = params.get("app") === GA_APP_ID;

  useEffect(() => {
    if (!requested || !tile) return;
    setOpen(true);
    const next = new URLSearchParams(params);
    ["app", "googleAnalytics", "reason"].forEach((key) => next.delete(key));
    setParams(next, { replace: true });
  }, [requested, tile, params, setParams]);

  if (!tile) return null;

  const lockedReason = !canManage && !tile.connected ? "Only workspace admins can connect Google Analytics." : undefined;

  return (
    <>
      <IntegrationTileCard tile={tile} busy={busy} lockedReason={lockedReason} onOpen={() => setOpen(true)} />
      <GoogleAnalyticsModal
        opened={open}
        workspaceId={workspaceId}
        status={status}
        busy={busy}
        canManage={canManage}
        onClose={() => setOpen(false)}
        onConnect={googleAnalytics.connect}
        onDisconnect={() => googleAnalytics.disconnect(() => setOpen(false))}
      />
    </>
  );
}
