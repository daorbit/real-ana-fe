import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/context";
import { onIdle } from "@/shared/lib/idle";
import { errMessage } from "@/shared/lib/notify";
import type { ApiError } from "@/shared/lib/http";
import { cancelPasskeyPrompt, passkeyAutofillSupported, passkeyCancelled, passkeysSupported } from "./passkeyClient";

type Handlers = { onSuccess: () => void; onError: (message: string) => void };

export function usePasskeySignIn(handlers: Handlers) {
  const { passkeySignIn } = useAuth();
  const [busy, setBusy] = useState(false);
  const latest = useRef({ ...handlers, passkeySignIn });
  latest.current = { ...handlers, passkeySignIn };

  const settle = useCallback((err: unknown) => {
    if (!passkeyCancelled(err)) latest.current.onError(errMessage(err, "Face ID or fingerprint didn't work. Try your password."));
  }, []);

  useEffect(() => {
    let live = true;
    const stopIdle = onIdle(() => {
      void passkeyAutofillSupported().then((ok) => {
        if (!ok || !live) return;
        latest.current
          .passkeySignIn(true)
          .then(() => live && latest.current.onSuccess())
          .catch((err: ApiError) => {
            if (live && err?.status === 401) settle(err);
          });
      });
    });
    return () => {
      live = false;
      stopIdle();
      void cancelPasskeyPrompt();
    };
  }, [settle]);

  const signIn = useCallback(async () => {
    setBusy(true);
    try {
      await latest.current.passkeySignIn(false);
      latest.current.onSuccess();
    } catch (err) {
      settle(err);
    } finally {
      setBusy(false);
    }
  }, [settle]);

  return { supported: passkeysSupported(), busy, signIn };
}
