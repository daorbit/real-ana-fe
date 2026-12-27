import { useCallback, useEffect, useRef, useState } from "react";
import { notifyError } from "@/shared/lib/notify";
import { verifyFailure, type VerifyFailure } from "../lib/verifyFailure";

type VerifyState<T> =
  | { phase: "form" }
  | { phase: "verifying" }
  | { phase: "verified"; result: T }
  | { phase: "failed"; failure: VerifyFailure };

const FORM = { phase: "form" } as const;

export function useSourceVerify<T>(check: () => Promise<T>) {
  const [state, setState] = useState<VerifyState<T>>(FORM);
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current += 1;
    },
    [],
  );

  const reset = useCallback(() => {
    run.current += 1;
    setState(FORM);
  }, []);

  const verify = async () => {
    run.current += 1;
    const current = run.current;
    setState({ phase: "verifying" });
    try {
      const result = await check();
      if (run.current === current) setState({ phase: "verified", result });
    } catch (e) {
      if (run.current !== current) return;
      const failure = verifyFailure(e);
      if (!failure) notifyError(e, "Could not check the connection. Try again.");
      setState(failure ? { phase: "failed", failure } : FORM);
    }
  };

  return { state, verify, reset };
}
