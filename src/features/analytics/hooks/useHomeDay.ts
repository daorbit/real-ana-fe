import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGetHomeDayQuery } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { demoHomeDay } from "@/features/demo/demoHome";
import { useDemoTick } from "@/features/demo/useDemoTick";
import { useRefetchOnFocus } from "@/shared/hooks/useRefetchOnFocus";
import { notifyError } from "@/shared/lib/notify";
import { POLL_MS } from "@/shared/lib/polling";
import { browserTimeZone } from "@/shared/lib/timeZone";

export function useHomeDay(workspaceId: string | undefined) {
  const { currentData, error, refetch, fulfilledTimeStamp, isFetching } = useGetHomeDayQuery(
    { workspaceId: workspaceId!, timeZone: browserTimeZone() },
    { skip: !workspaceId, pollingInterval: POLL_MS, skipPollingIfUnfocused: true },
  );
  useRefetchOnFocus(refetch, fulfilledTimeStamp, POLL_MS, Boolean(workspaceId));

  const [refreshing, setRefreshing] = useState(false);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const notified = useRef(false);
  useEffect(() => {
    if (error && !notified.current) notifyError(error, "Could not load analytics.");
    notified.current = Boolean(error);
  }, [error]);

  const { demo } = useDemo();
  const tick = useDemoTick(demo);
  const sample = useMemo(() => (demo && tick >= 0 ? demoHomeDay() : null), [demo, tick]);

  return {
    day: sample ?? currentData ?? null,
    failed: !sample && Boolean(error) && !isFetching && !currentData,
    refresh,
    refreshing,
    lastUpdated: fulfilledTimeStamp ? new Date(fulfilledTimeStamp) : null,
  };
}
