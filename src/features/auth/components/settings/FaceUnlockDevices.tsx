import { ActionIcon, Tooltip } from "@mantine/core";
import { Trash2 } from "lucide-react";
import { timeAgo } from "@/shared/lib/format";
import type { SavedPasskey } from "@/features/auth/passkeys/passkeyClient";
import classes from "./FaceUnlock.module.css";

function usedLine(passkey: SavedPasskey): string {
  const used = passkey.lastUsedAt ? `Last used ${timeAgo(passkey.lastUsedAt)}` : "Not used yet";
  return passkey.synced ? `${used} · Synced` : used;
}

export function FaceUnlockDevices({ passkeys, onRemove }: { passkeys: SavedPasskey[]; onRemove: (id: string) => void }) {
  return (
    <ul className={classes.devices}>
      {passkeys.map((passkey) => (
        <li key={passkey.id} className={classes.device}>
          <div className={classes.deviceText}>
            <span className={classes.deviceName}>{passkey.name || "Device"}</span>
            <span className={classes.deviceMeta}>{usedLine(passkey)}</span>
          </div>
          <Tooltip label="Remove" withArrow>
            <ActionIcon variant="subtle" color="gray" aria-label={`Remove ${passkey.name || "device"}`} onClick={() => onRemove(passkey.id)}>
              <Trash2 size={15} />
            </ActionIcon>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}
