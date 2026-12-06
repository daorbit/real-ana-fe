import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "@/app/store/api";
import type { RefreshSource } from "@/features/analytics/components/homeBoard/homeWidgetLook";

const TAGS = {
  search: ["SearchConsole", "SearchPerformance"],
  ga: ["GoogleAnalytics", "GoogleAnalyticsReport"],
  seo: ["Seo"],
} as const;

const SPIN_MS = 900;

type Sources = {
  refreshStats: () => void;
  statsBusy: boolean;
  refetchLive: () => void;
  liveBusy: boolean;
};

export function useHomeRefresh({ refreshStats, statsBusy, refetchLive, liveBusy }: Sources) {
  const dispatch = useDispatch();
  const [pending, setPending] = useState<Partial<Record<RefreshSource, boolean>>>({});
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const refresh = useCallback(
    (source: RefreshSource) => {
      if (source === "stats") return refreshStats();
      if (source === "live") return refetchLive();
      dispatch(api.util.invalidateTags([...TAGS[source]]));
      setPending((p) => ({ ...p, [source]: true }));
      timers.current.push(setTimeout(() => setPending((p) => ({ ...p, [source]: false })), SPIN_MS));
    },
    [dispatch, refreshStats, refetchLive],
  );

  const busy = useCallback(
    (source: RefreshSource) =>
      source === "stats" ? statsBusy : source === "live" ? liveBusy : Boolean(pending[source]),
    [statsBusy, liveBusy, pending],
  );

  return { refresh, busy };
}
