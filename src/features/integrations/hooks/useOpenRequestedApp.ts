import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const HANDOFF_KEYS = ["app", "googleAnalytics", "searchConsole", "reason"];

export function useOpenRequestedApp(appId: string, ready: boolean, open: () => void) {
  const [params, setParams] = useSearchParams();
  const requested = params.get("app") === appId;

  useEffect(() => {
    if (!requested || !ready) return;
    open();
    const next = new URLSearchParams(params);
    HANDOFF_KEYS.forEach((key) => next.delete(key));
    setParams(next, { replace: true });
  }, [requested, ready, params, setParams, open]);
}
