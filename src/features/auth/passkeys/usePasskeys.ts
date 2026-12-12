import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context";
import type { IdentityProof } from "@/features/auth/components/settings/identityProof";
import { addPasskey, deletePasskey, listPasskeys, type SavedPasskey } from "./passkeyClient";

const NONE: SavedPasskey[] = [];

export function usePasskeys() {
  const { user, refreshUser } = useAuth();
  const count = user?.passkeyCount ?? 0;
  const [passkeys, setPasskeys] = useState<SavedPasskey[]>(NONE);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!count) {
      setPasskeys(NONE);
      return;
    }
    let live = true;
    setLoading(true);
    listPasskeys()
      .then((rows) => live && setPasskeys(rows))
      .catch(() => live && setPasskeys(NONE))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [count]);

  const add = useCallback(
    async (proof: IdentityProof | Record<string, never>) => {
      setPasskeys(await addPasskey(proof));
      await refreshUser();
    },
    [refreshUser],
  );

  const remove = useCallback(
    async (id: string) => {
      await deletePasskey(id);
      setPasskeys((rows) => rows.filter((row) => row.id !== id));
      await refreshUser();
    },
    [refreshUser],
  );

  return { passkeys, loading, add, remove };
}
