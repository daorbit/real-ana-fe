import { useGetLiveQuery } from "@/app/store";
import { useRefetchOnFocus } from "@/shared/hooks/useRefetchOnFocus";

export const LIVE_POLL_MS = 30_000;
const LIVE_WINDOW_MS = 5 * 60_000;

export function useLive(
  workspaceId: string | undefined,
  filter?: string,
  sites?: string[],
) {
  const { data, isFetching, refetch, startedTimeStamp, fulfilledTimeStamp } = useGetLiveQuery(
    { workspaceId: workspaceId!, filter, sites },
    {
      skip: !workspaceId,
      pollingInterval: LIVE_POLL_MS,
      skipPollingIfUnfocused: true,
    },
  );

  useRefetchOnFocus(refetch, fulfilledTimeStamp, LIVE_POLL_MS, Boolean(workspaceId));

  const expired = Boolean(
    startedTimeStamp && fulfilledTimeStamp && startedTimeStamp - fulfilledTimeStamp > LIVE_WINDOW_MS,
  );
  const current = expired ? undefined : data;

  return {
    live: current?.live ?? 0,
    livePages: current?.livePages ?? [],
    liveCountries: current?.liveCountries ?? [],
    audience: current?.audience ?? null,
    isFetching,
    refetch,
  };
}
