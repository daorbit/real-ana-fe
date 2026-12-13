import { Lock, LockOpen } from "lucide-react";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";

export function GaLockButton({ locked, onToggle }: { locked: boolean; onToggle: () => void }) {
  return (
    <ToolbarIconButton
      icon={locked ? LockOpen : Lock}
      label={locked ? "Unlock layout" : "Lock layout"}
      pressed={locked}
      onClick={onToggle}
    />
  );
}
