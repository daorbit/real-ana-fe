import { useState } from "react";
import { CloseButton, Modal } from "@mantine/core";
import { PlugZap } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import type { useAiAssistants } from "../../hooks/useAiAssistants";
import type { AssistantId } from "../../lib/aiAssistants";
import { BrandMark } from "../logos/BrandMarks";
import { AiToolPanel } from "./AiToolPanel";
import { AiToolsNav } from "./AiToolsNav";
import classes from "./AiToolsDialog.module.css";

const HEADER_MARKS: AssistantId[] = ["claude", "chatgpt", "gemini"];

interface Props {
  opened: boolean;
  onClose: () => void;
  assistants: ReturnType<typeof useAiAssistants>;
  workspaceName: string;
  initialId?: AssistantId;
}

function DialogHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className={classes.header}>
      <div className={classes.logoStack} aria-hidden>
        {HEADER_MARKS.map((id) => (
          <BrandMark key={id} id={id} size={36} />
        ))}
      </div>
      <div className={classes.headerText}>
        <div className={classes.headerTitle}>Connect Quantalog to your AI tools</div>
        <div className={classes.headerHint}>
          Ask Claude, ChatGPT, Gemini, Cursor or Codex about your traffic, Google Analytics, Search Console, forms, leads and tasks.
        </div>
      </div>
      <CloseButton onClick={onClose} aria-label="Close" />
    </div>
  );
}

export function AiToolsDialog({ opened, onClose, assistants, workspaceName, initialId }: Props) {
  const [activeId, setActiveId] = useState<AssistantId>(initialId ?? "claude");
  const active = assistants.items.find((item) => item.info.id === activeId) ?? assistants.items[0];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      withCloseButton={false}
      size={980}
      radius="lg"
      centered
      classNames={{ content: classes.content, body: classes.body }}
    >
      <DialogHeader onClose={onClose} />
      {assistants.available && active ? (
        <div className={classes.layout}>
          <AiToolsNav items={assistants.items} activeId={active.info.id} onSelect={setActiveId} />
          <AiToolPanel
            item={active}
            workspaceName={workspaceName}
            loading={assistants.loading}
            revokingId={assistants.revokingId}
            onDisconnect={assistants.disconnect}
          />
        </div>
      ) : (
        <div className={classes.unavailable}>
          <EmptyState
            icon={PlugZap}
            title="AI connections aren't available"
            description="Connecting AI tools is turned off for this Quantalog. Try again later."
            minHeight="auto"
            compact
          />
        </div>
      )}
    </Modal>
  );
}
