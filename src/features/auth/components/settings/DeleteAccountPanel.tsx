import { useState } from "react";
import { Button } from "@mantine/core";
import { SecurityGroup, SecurityRow } from "./SecurityGroup";
import { DeleteAccountModal } from "./DeleteAccountModal";
import { useAuth } from "@/features/auth/context";

export function DeleteAccountPanel() {
  const { user, isDemo } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user || isDemo || user.impersonating || user.role !== "user") return null;

  return (
    <>
      <SecurityGroup>
        <SecurityRow
          title="Delete account"
          description="Removes your account, every workspace you own and all of their data."
          action={
            <Button variant="light" color="red" size="xs" radius="md" onClick={() => setOpen(true)}>
              Delete…
            </Button>
          }
        />
      </SecurityGroup>
      {open && <DeleteAccountModal user={user} onClose={() => setOpen(false)} />}
    </>
  );
}
