import { useState } from "react";
import { Button, Modal, Stack, Text } from "@mantine/core";
import { ScanFace } from "lucide-react";
import { SecurityRow } from "./SecurityGroup";
import { StatusBadge } from "./StatusBadge";
import { ConfirmIdentityField } from "./ConfirmIdentityField";
import { hasIdentityFactor, identityProof, identityPrompt } from "./identityProof";
import { FaceUnlockDevices } from "./FaceUnlockDevices";
import { useAuth } from "@/features/auth/context";
import { usePasskeys } from "@/features/auth/passkeys/usePasskeys";
import { passkeyCancelled, passkeysSupported } from "@/features/auth/passkeys/passkeyClient";
import { notify, errMessage } from "@/shared/lib/notify";

export function FaceUnlockPanel() {
  const { user } = useAuth();
  const { passkeys, add, remove } = usePasskeys();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [proof, setProof] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user || user.demo) return null;

  const supported = passkeysSupported();
  const on = Boolean(user.passkeyCount);

  const setUp = async (value?: string) => {
    setBusy(true);
    try {
      await add(value ? identityProof(user, value) : {});
      setConfirmOpen(false);
      setProof("");
      notify.success("Face ID and fingerprint are on for this device.", "Security");
    } catch (err) {
      if (!passkeyCancelled(err)) notify.error(errMessage(err, "Could not set up Face ID and fingerprint."), "Security");
    } finally {
      setBusy(false);
    }
  };

  const start = () => {
    if (hasIdentityFactor(user)) setConfirmOpen(true);
    else void setUp();
  };

  const removeDevice = async (id: string) => {
    try {
      await remove(id);
      notify.success("Removed from that device.", "Security");
    } catch (err) {
      notify.error(errMessage(err, "Could not remove that device."), "Security");
    }
  };

  return (
    <>
      <SecurityRow
        icon={ScanFace}
        hue="violet"
        title="Face ID and fingerprint"
        status={<StatusBadge on={on} />}
        description={
          supported
            ? "Sign in and unlock the screen with Face ID, Touch ID, your phone's fingerprint or Windows Hello. Your face and fingerprint never leave your device."
            : "This browser can't use Face ID or fingerprint. Try a recent Chrome, Safari or Edge."
        }
        action={
          supported ? (
            <Button variant="default" radius="xl" leftSection={<ScanFace size={15} />} loading={busy} onClick={start}>
              {on ? "Add this device" : "Set up"}
            </Button>
          ) : undefined
        }
      >
        {passkeys.length > 0 && <FaceUnlockDevices passkeys={passkeys} onRemove={(id) => void removeDevice(id)} />}
      </SecurityRow>

      <Modal opened={confirmOpen} onClose={() => setConfirmOpen(false)} title="Set up Face ID and fingerprint" radius="lg" size={400} centered>
        <Stack gap="md" pt={4}>
          <Text size="sm" c="dimmed">
            {identityPrompt(user)}, then follow your device's prompt.
          </Text>
          <ConfirmIdentityField user={user} value={proof} onChange={setProof} onSubmit={() => void setUp(proof)} />
          <Button fullWidth size="md" loading={busy} disabled={!proof.trim()} onClick={() => void setUp(proof)}>
            Continue
          </Button>
        </Stack>
      </Modal>
    </>
  );
}
