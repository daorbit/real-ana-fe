import { useState } from "react";
import { ConnectionGroup } from "@/features/auth/components/settings/ConnectionGroup";
import type { useAiAssistants } from "../../hooks/useAiAssistants";
import type { AssistantId } from "../../lib/aiAssistants";
import { CATEGORY_HINT, CATEGORY_TITLE } from "../../lib/catalog";
import { matchesFilter, type ConnectionFilter } from "../../lib/filter";
import { IntegrationTileCard } from "../IntegrationTileCard";
import { AiToolsDialog } from "./AiToolsDialog";

interface Props {
  assistants: ReturnType<typeof useAiAssistants>;
  workspaceName: string;
  lockedReason?: string;
  filter: ConnectionFilter;
}

export function AiAssistantsConnection({ assistants, workspaceName, lockedReason, filter }: Props) {
  const [openId, setOpenId] = useState<AssistantId | null>(null);

  if (!assistants.available) return null;

  const visible = assistants.items.filter((item) => matchesFilter(item.entry, filter));

  return (
    <>
      {visible.length > 0 && (
        <ConnectionGroup title={CATEGORY_TITLE.ai} hint={CATEGORY_HINT.ai}>
          {visible.map((item) => (
            <IntegrationTileCard
              key={item.info.id}
              tile={item.tile}
              busy={assistants.loading}
              lockedReason={lockedReason}
              onOpen={() => setOpenId(item.info.id)}
            />
          ))}
        </ConnectionGroup>
      )}
      {openId && (
        <AiToolsDialog
          opened
          initialId={openId}
          assistants={assistants}
          workspaceName={workspaceName}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
