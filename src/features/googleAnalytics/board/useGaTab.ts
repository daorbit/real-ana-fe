import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { gaTabOf, type GaTab } from "@/features/googleAnalytics/board/gaTabs";

const PARAM = "tab";

export function useGaTab(): [GaTab, (tab: GaTab) => void] {
  const [params, setParams] = useSearchParams();
  const setTab = useCallback(
    (tab: GaTab) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (tab === "board") next.delete(PARAM);
          else next.set(PARAM, tab);
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );
  return [gaTabOf(params.get(PARAM)), setTab];
}
