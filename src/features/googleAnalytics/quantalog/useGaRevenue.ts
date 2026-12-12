import { useMemo } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useDemo } from "@/features/demo/context";
import { demoRevenue } from "@/features/demo/demoRevenue";
import { useGetWorkspaceRevenueQuery } from "@/features/revenue/api";
import type { GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";

const FALLBACK_DAYS = 30;

export function useGaRevenue(source: GaReadySource) {
  const { demo } = useDemo();
  const { workspaceId, start, end } = source;
  const query = useGetWorkspaceRevenueQuery(
    demo ? skipToken : { workspaceId, days: FALLBACK_DAYS, ...(start && end ? { start, end } : {}) },
  );
  const sample = useMemo(() => (demo ? demoRevenue(FALLBACK_DAYS) : null), [demo]);
  const data = sample ?? query.currentData;
  return {
    data,
    loading: !data && query.isFetching,
    failed: !data && query.isError,
    fetching: query.isFetching,
    retry: () => void query.refetch(),
  };
}
