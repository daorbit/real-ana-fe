import { useMemo } from "react";
import { useGetHomeWeekQuery } from "@/app/store";
import { useDemo } from "@/features/demo/context";
import { demoHomeWeek } from "@/features/demo/demoHome";
import { browserTimeZone } from "@/shared/lib/timeZone";

export function useHomeWeek(workspaceId: string, enabled: boolean) {
  const { demo } = useDemo();
  const { currentData, isError, isFetching, refetch } = useGetHomeWeekQuery(
    { workspaceId, timeZone: browserTimeZone() },
    { skip: !enabled || demo },
  );
  const sample = useMemo(() => (demo && enabled ? demoHomeWeek() : null), [demo, enabled]);

  return {
    week: sample ?? currentData ?? null,
    failed: !sample && isError && !isFetching && !currentData,
    retry: () => void refetch(),
  };
}
