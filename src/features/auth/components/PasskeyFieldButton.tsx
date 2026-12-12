import { ActionIcon, Loader, Tooltip } from "@mantine/core";
import { ScanFace } from "lucide-react";

export function PasskeyFieldButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <Tooltip label="Sign in with Face ID or fingerprint" withArrow>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="md"
        aria-label="Sign in with Face ID or fingerprint"
        disabled={busy}
        onClick={onClick}
      >
        {busy ? <Loader size={16} /> : <ScanFace size={20} strokeWidth={1.8} />}
      </ActionIcon>
    </Tooltip>
  );
}
