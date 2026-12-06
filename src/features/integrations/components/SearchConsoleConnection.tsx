import { useCallback, useState } from "react";
import { SEARCH_CONSOLE_ID, type useSearchConsoleConnection } from "../hooks/useSearchConsoleConnection";
import { useOpenRequestedApp } from "../hooks/useOpenRequestedApp";
import { IntegrationTileCard } from "./IntegrationTileCard";
import { SearchConsoleModal } from "./SearchConsoleModal";

interface Props {
  workspaceId: string;
  searchConsole: ReturnType<typeof useSearchConsoleConnection>;
  canManage: boolean;
}

export function SearchConsoleConnection({ workspaceId, searchConsole, canManage }: Props) {
  const [open, setOpen] = useState(false);
  const { tile, status, busy } = searchConsole;
  const show = useCallback(() => setOpen(true), []);
  useOpenRequestedApp(SEARCH_CONSOLE_ID, Boolean(tile), show);
  if (!tile) return null;

  const lockedReason = !canManage && !tile.connected ? "Only workspace admins can connect Google Search Console." : undefined;

  return (
    <>
      <IntegrationTileCard tile={tile} busy={busy} lockedReason={lockedReason} onOpen={show} />
      <SearchConsoleModal
        opened={open}
        workspaceId={workspaceId}
        status={status}
        busy={busy}
        canManage={canManage}
        onClose={() => setOpen(false)}
        onDisconnect={() => searchConsole.disconnect(() => setOpen(false))}
      />
    </>
  );
}
