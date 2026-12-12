import { api } from "@/app/store/api";
import type { RevenueDays, WorkspaceRevenue } from "./types";

const revenueApi = api.enhanceEndpoints({ addTagTypes: ["Revenue"] }).injectEndpoints({
  endpoints: (build) => ({
    getWorkspaceRevenue: build.query<WorkspaceRevenue, { workspaceId: string; days: RevenueDays }>({
      query: ({ workspaceId, days }) => ({ url: `/api/workspaces/${workspaceId}/revenue`, params: { days } }),
      providesTags: (_r, _e, { workspaceId, days }) => [{ type: "Revenue", id: `${workspaceId}:${days}` }],
    }),
  }),
});

export const { useGetWorkspaceRevenueQuery } = revenueApi;
