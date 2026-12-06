import { useState } from "react";
import type { useSearchConsoleConnection } from "../hooks/useSearchConsoleConnection";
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
  if (!tile) return null;

  const lockedReason = !canManage && !tile.connected ? "Only workspace admins can connect Google Search Console." : undefined;

  return (
    <>
      <IntegrationTileCard tile={tile} busy={busy} lockedReason={lockedReason} onOpen={() => setOpen(true)} />
      <SearchConsoleModal
        opened={open}
        workspaceId={workspaceId}
        status={status}
        busy={busy}
        canManage={canManage}
        onClose={() => setOpen(false)}
        onConnect={searchConsole.connect}
        onDisconnect={() => searchConsole.disconnect(() => setOpen(false))}
      />
    </>
  );
}
