import { useWorkspace } from "@/features/workspace/context";
import { useAiAssistants } from "../../hooks/useAiAssistants";
import { AI_ASSISTANTS } from "../../lib/aiAssistants";
import { AiToolsDialog } from "./AiToolsDialog";

export default function AiToolsLauncher({ onClose }: { onClose: () => void }) {
  const { active } = useWorkspace();
  const assistants = useAiAssistants(active?._id ?? null, true, AI_ASSISTANTS);

  return <AiToolsDialog opened onClose={onClose} assistants={assistants} workspaceName={active?.name ?? ""} />;
}
