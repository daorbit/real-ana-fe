import { api } from "@/app/store/api";
import type { RevenueDays, WorkspaceRevenue } from "./types";

export type RevenueArgs = { workspaceId: string; days: RevenueDays; start?: string; end?: string };

function rangeId({ workspaceId, days, start, end }: RevenueArgs): string {
  return start && end ? `${workspaceId}:${start}~${end}` : `${workspaceId}:${days}`;
}

const revenueApi = api.enhanceEndpoints({ addTagTypes: ["Revenue"] }).injectEndpoints({
  endpoints: (build) => ({
    getWorkspaceRevenue: build.query<WorkspaceRevenue, RevenueArgs>({
      query: ({ workspaceId, days, start, end }) => ({
        url: `/api/workspaces/${workspaceId}/revenue`,
        params: start && end ? { days, start, end } : { days },
      }),
      providesTags: (_r, _e, args) => [{ type: "Revenue", id: rangeId(args) }],
    }),
  }),
});

export const { useGetWorkspaceRevenueQuery } = revenueApi;
