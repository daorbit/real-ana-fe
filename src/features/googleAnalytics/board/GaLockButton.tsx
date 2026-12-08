import { Button } from "@mantine/core";
import { Lock, LockOpen } from "lucide-react";

export function GaLockButton({ locked, onToggle }: { locked: boolean; onToggle: () => void }) {
  const Icon = locked ? LockOpen : Lock;
  return (
    <Button size="xs" variant="default" leftSection={<Icon size={14} />} aria-pressed={locked} onClick={onToggle}>
      {locked ? "Unlock layout" : "Lock layout"}
    </Button>
  );
}
