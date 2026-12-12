import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { hasSession, isDemoSession } from "@/shared/lib/sessionHint";
import { notify, errMessage, isPlanLimit, quotaLimitInfo, planLimitReason } from "@/shared/lib/notify";
import { resolveDemoRequest, resolveDemoWrite } from "@/features/demo/demoResolver";
import { reportLoadFailure } from "@/shared/lib/loadFailure";
import { filterParam } from "@/features/searchConsole/filterParam";
import { isSearchConsoleSignedOut } from "@/features/searchConsole/googleSession";
import type {
  AdminUserPage, UserAudience, AdminUserBilling, AdminUserOverview, ApiKey, ApiKeyUsage, ApiKeyUsageWindow, Site, Stats, Workspace,
  FunnelStepInput, FunnelReport, FunnelOverviewRow, SavedFunnel, RetentionCohort, FlowNode, FlowEdge,
  HeatmapDevice, HeatmapPagesResponse, PageHeatmap,
  EmailStatus, EmailSegment, EmailSegmentId, EmailRecipient, EmailSendResult, MailTemplate,
  MailLayout, Branding, BrandingInput, NavPrefs, WorkspaceSetupResponse,
  MediaAsset, MediaListResult, MediaKind, MediaUploadInput,
} from "@/shared/types";
import type { Placed } from "@/features/analytics/widgetCatalog";
import type { TrackerOptions } from "@/features/workspace/tracker";
import { formsQuery } from "@/features/integrations/lib/formsClient";
import { setupRequest, type SetupUpdate } from "@/features/useCases/lib/setupRequest";
import { invoicesQuery } from "@/features/invoices/lib/invoicesClient";
import {
  gaReportsCacheKey,
  gaReportsQuery,
  mergeGaReports,
  missingReportKeys,
  type GaReportsArgs,
} from "@/features/googleAnalytics/lib/gaReportsQuery";
import type { InvoicingProfile, InvoicingProfileResponse } from "@/features/invoices/types";
import type {
  FormsApp, FormsAppTestResult, PaymentSettings, PaymentSettingsInput, PaymentTestResult,
  PaymentMode, PaymentProvider, CalendarStatus, SheetsStatus,
} from "@/features/integrations/types";
import type {
  ShareState, SharePanels, SeoReport, SeoReportSummary, SeoCompetitor,
  SeoCompetitorAnalysis, SeoCompetitorHistoryPoint, SeoCompetitorBriefResponse,
  SeoFieldVitals, SeoCrawlReport, SeoPageList,
  SeoShareState, SeoSharePanels, SeoShareLink, PublicSeoReport,
  DemoUsage, DbStats, DbStorageStats, DbConnection, DbConnectionInput, WorkersAiTrendPoint, OpsAlertSettings, OpsAlertSettingsInput, Role, LinkedInStatus, InstagramStatus, ScheduledPost, ScheduledPostsResponse, SentPostsResponse,
  PostFrequency, PostMode, PostProvider,
  Plan, AppPrice, PaidAppId, StartAppPurchaseResponse, OrbitImageModelOption, AddonPack, BillingCycle, Currency, CurrencyPrices, FxStatus, FxSnapshot,
  ReportSchedule, ReportScheduleInput, WhatsAppStatus, TelegramStatus, TelegramChat,
  StartSubscriptionResponse, StartAddonPurchaseResponse, VerifyPurchaseBody, PaymentGateway,
  Coupon, CouponCheckResult, CheckoutPreview, Invoice, QuotaSummary, UsageHistory,
  MyReferrals, ReferralSettings, AdminReferralPage, ReferralOverview, TopReferrer,
  MembersResponse, WorkspaceInvite, WorkspaceRole, InvitePreview, WorkspaceApps, WorkspaceAppId,
  AuditCategory, AuditPage, WorkspaceAuditPage,
  Segment, Marker, MarkerKind, StatsFilter,
  CompareMode, BreakdownComparisonRow,
  GoogleReviewsStatus, GoogleReviewLocation, GoogleAvailableLocations,
  GoogleReviewsList, GoogleSyncResult, GooglePlaceResult,
  SearchConsoleStatus, SearchConsoleProperties, SearchPerformance,
  GoogleAnalyticsStatus, GoogleAnalyticsBoard, GoogleAnalyticsOverview, GoogleAnalyticsRealtime, GoogleAnalyticsReports,
  GoogleAnalyticsFields,
  SearchBreakdown, SearchBreakdownDimension, SearchSitemaps, SearchInspection,
  SearchType, SearchBreakdownSort, SearchInsights, SearchDrilldown, SearchHourly,
  SearchTrackedKeywords, SearchCompetingPages,
  SearchFilter, SearchVitalsDevice, SearchWebVitals, SearchPageVitals, SearchIndexing, SearchIndexCheckRun,
  NotificationPage, NotificationPrefsResponse, LiveAudience,
} from "@/shared/types";

const BASE = import.meta.env.VITE_API_BASE ?? "";


const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE,
  credentials: "include",
});



const DEMO_ANSWER_DELAY_MS = 700;

const DEMO_LIVE_READS =["/api/billing/plans", "/api/billing/addons"];

function isPublicCatalogue(url: string, isWrite: boolean): boolean {
  if (isWrite) return false;
  const path = url.split("?")[0];
  return DEMO_LIVE_READS.includes(path);
}

const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  apiArg,
  extra
) => {
  const method = typeof args === "string" ? "GET" : args.method ?? "GET";
  const url = typeof args === "string" ? args : args.url;
  const isWrite = method.toUpperCase() !== "GET";

  if (isDemoSession() && !isPublicCatalogue(url, isWrite)) {

    if (isWrite) {
      const answered = resolveDemoWrite(url, typeof args === "string" ? undefined : args.body);
      if (answered !== undefined) {
        await new Promise((r) => setTimeout(r, DEMO_ANSWER_DELAY_MS));
        return { data: answered };
      }
      notify.info("You're in demo mode — changes are turned off here.", "Read-only demo");
      return Promise.resolve({
        error: { status: 403, data: { error: "demo mode is read-only" } } as FetchBaseQueryError,
      });
    }
    const data = resolveDemoRequest(url);
    return Promise.resolve({ data: data ?? undefined });
  }

  let result = await rawBaseQuery(args, apiArg, extra);

  const status = result.error?.status;
  const transient =
    !isWrite &&
    (status === "FETCH_ERROR" ||
      status === "TIMEOUT_ERROR" ||
      (typeof status === "number" && status >= 500));
  if (transient) {
    for (let attempt = 1; attempt <= 2 && result.error; attempt++) {
      await new Promise((r) => setTimeout(r, attempt * 400));
      result = await rawBaseQuery(args, apiArg, extra);
    }
    if (result.error) reportLoadFailure(apiArg.signal);
  }

  if (result.error?.status === 401 && hasSession() && !url.includes("/auth/")) {
    void import("@/shared/lib/session").then((m) => m.handleSessionExpired());
  }


  if (isSearchConsoleSignedOut(url, result.error)) {
    apiArg.dispatch(api.util.invalidateTags(["SearchConsole"]));
  }

  if (result.error?.status === 423) {
    void import("@/shared/lib/lockState").then((m) => m.showLock());
  }


  if (isPlanLimit(result.error)) {
    notify.quotaLimit(
      errMessage(result.error, "Upgrade your plan to continue."),
      quotaLimitInfo(result.error),
      planLimitReason(result.error),
    );
  }
  return result;
};

export const API_TAGS = ["Workspace", "Site", "Stats", "ApiKey", "InstallStatus", "Layout", "Theme", "AdminUser", "AdminUserBilling", "Funnel", "Share", "Seo", "Competitor", "DemoUsage", "DbStats", "EmailSegment", "Plan", "AddonPack", "Billing", "Coupon", "Fx", "ReportSchedule", "Segment", "Marker", "Members", "Branding", "Media", "Usage", "LinkedIn", "Instagram", "ScheduledPost", "SentPost", "OrbitConversation", "GoogleReviews", "GoogleReviewList", "SearchConsole", "SearchPerformance", "SearchKeywords", "GoogleAnalytics", "GoogleAnalyticsReport", "Notification", "NotificationCount", "NotificationPrefs", "Referral", "AdminReferral", "Audit", "FormsApps", "FormsPayments", "FormsCalendar", "FormsSheets", "FormsWebhook", "Telegram", "WhatsApp", "AdminOpsAlerts", "InvoicingProfile", "DbConnection"] as const;

export const api = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: API_TAGS,
  // Hold a cached entry for 5 minutes after the last component stops using it.
  keepUnusedDataFor: 300,
  endpoints: (build) => ({

    /* ------------------------------ notifications ----------------------------- */

    /**
     * The bell's number, and the only endpoint in the app that polls forever.
     *
     * Kept separate from the feed on purpose: this runs on a timer in every open
     * tab for as long as the tab is open, and the list is fetched only when the
     * panel is actually opened. Merging them would mean paying for a page of
     * rows every interval to render a single digit.
     */
    getNotificationCount: build.query<{ count: number }, void>({
      query: () => "/api/notifications/unread-count",
      providesTags: ["NotificationCount"],
    }),

    /**
     * The feed, paged by cursor.
     *
     * `serializeQueryArgs` drops the cursor so every page lands in one cache
     * entry, and `merge` appends — the same infinite-list shape as
     * `getSentPosts`. Without that, each page would replace the last and the
     * panel would appear to jump back to the top as you scroll.
     */
    getNotifications: build.query<
      NotificationPage,
      { cursor?: string | null; unread?: boolean } | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        if (args && "cursor" in args && args.cursor) params.set("cursor", args.cursor);
        if (args && "unread" in args && args.unread) params.set("unread", "true");
        const qs = params.toString();
        return `/api/notifications${qs ? `?${qs}` : ""}`;
      },
      serializeQueryArgs: ({ endpointName, queryArgs }) =>
        // The unread filter is a different list, so it gets its own entry; the
        // cursor is a position within one list and must not fragment the cache.
        `${endpointName}-${queryArgs && "unread" in queryArgs && queryArgs.unread ? "unread" : "all"}`,
      merge: (current, incoming, { arg }) => {
        // A fetch with no cursor is a refresh from the top, not another page.
        if (!arg || !("cursor" in arg) || !arg.cursor) return incoming;

        const seen = new Set(current.items.map((i) => i.id));
        current.items.push(...incoming.items.filter((i) => !seen.has(i.id)));
        current.nextCursor = incoming.nextCursor;
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        (currentArg as { cursor?: string } | undefined)?.cursor !==
        (previousArg as { cursor?: string } | undefined)?.cursor,
      providesTags: ["Notification"],
    }),

    /**
     * Clear the badge without marking anything read.
     *
     * Invalidates only the count: the rows are unchanged, and refetching the
     * list here would repaint the panel the moment it opened.
     */
    markNotificationsSeen: build.mutation<{ ok: true }, void>({
      query: () => ({ url: "/api/notifications/seen", method: "POST" }),
      invalidatesTags: ["NotificationCount"],
    }),

    markNotificationsRead: build.mutation<{ ok: true }, { ids: string[] }>({
      query: (body) => ({ url: "/api/notifications/read", method: "POST", body }),
      // Optimistic, because the row is already being dismissed under the
      // pointer — waiting for a round trip to grey it out reads as lag.
      async onQueryStarted({ ids }, { dispatch, queryFulfilled }) {
        const marked = new Set(ids);
        const now = new Date().toISOString();
        const patches = (["all", "unread"] as const).map((scope) =>
          dispatch(
            api.util.updateQueryData(
              "getNotifications",
              scope === "unread" ? { unread: true } : undefined,
              (draft) => {
                for (const item of draft.items) {
                  if (marked.has(item.id)) item.readAt = now;
                }
              },
            ),
          ),
        );
        try {
          await queryFulfilled;
        } catch {
          patches.forEach((patch) => patch.undo());
        }
      },
    }),

    markNotificationUnread: build.mutation<{ ok: true }, { id: string }>({
      query: (body) => ({ url: "/api/notifications/unread", method: "POST", body }),
      invalidatesTags: ["Notification"],
    }),

    markAllNotificationsRead: build.mutation<{ ok: true }, void>({
      query: () => ({ url: "/api/notifications/read-all", method: "POST" }),
      invalidatesTags: ["Notification", "NotificationCount"],
    }),

    deleteNotifications: build.mutation<{ ok: true }, { ids: string[] }>({
      query: (body) => ({ url: "/api/notifications/delete", method: "POST", body }),
      invalidatesTags: ["Notification", "NotificationCount"],
    }),

    getNotificationPreferences: build.query<NotificationPrefsResponse, void>({
      query: () => "/api/notifications/preferences",
      providesTags: ["NotificationPrefs"],
    }),

    updateNotificationPreference: build.mutation<
      { ok: true },
      { type: string; inApp?: boolean; push?: boolean }
    >({
      query: (body) => ({ url: "/api/notifications/preferences", method: "PATCH", body }),
      invalidatesTags: ["NotificationPrefs"],
    }),

    subscribeToPush: build.mutation<
      { ok: true },
      { endpoint: string; keys: { p256dh: string; auth: string } }
    >({
      query: (body) => ({ url: "/api/notifications/push/subscribe", method: "POST", body }),
    }),

    unsubscribeFromPush: build.mutation<{ ok: true }, { endpoint: string }>({
      query: (body) => ({ url: "/api/notifications/push/unsubscribe", method: "POST", body }),
    }),

    sendTestPush: build.mutation<
      { subscriptions: number; sent: number; failed: number; errors: string[] },
      void
    >({
      query: () => ({ url: "/api/notifications/push/test", method: "POST" }),
    }),

    getWorkspaceUsage: build.query<QuotaSummary, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/usage`,
      providesTags: ["Usage"],
    }),

    getWorkspaceUsageHistory: build.query<UsageHistory, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/usage/history`,
      providesTags: ["Usage"],
    }),

    getWorkspaces: build.query<Workspace[], void>({
      query: () => "/api/workspaces",
      // Also tagged "Billing": each workspace carries the plan it is on, so a
      // purchase has to refetch this list to show what was bought.
      providesTags: (result) => [
        "Workspace",
        "Billing",
        ...(result ?? []).map((w) => ({ type: "Workspace" as const, id: w._id })),
      ],
    }),

    createWorkspace: build.mutation<Workspace, { name: string }>({
      query: (body) => ({ url: "/api/workspaces", method: "POST", body }),
      invalidatesTags: ["Workspace"],
    }),

    renameWorkspace: build.mutation<Workspace, { id: string; name: string }>({
      query: ({ id, name }) => ({
        url: `/api/workspaces/${id}`,
        method: "PATCH",
        body: { name },
      }),
      invalidatesTags: ["Workspace"],
      // The new name lands in the list the instant the user commits it, and
      // rolls back if the PATCH fails — a rename is trivial and the wait for a
      // round-trip is the only slow part of it.
      async onQueryStarted({ id, name }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          api.util.updateQueryData("getWorkspaces", undefined, (draft) => {
            const ws = draft.find((w) => w._id === id);
            if (ws) ws.name = name;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    setWorkspaceApp: build.mutation<{ apps: WorkspaceApps }, { workspaceId: string; app: WorkspaceAppId; enabled: boolean }>({
      query: ({ workspaceId, app, enabled }) => ({
        url: `/api/workspaces/${workspaceId}/apps/${app}`,
        method: "PUT",
        body: { enabled },
      }),
      invalidatesTags: (_r, _e, { workspaceId, app }) =>
        app === "publicDashboard" ? [{ type: "Share", id: workspaceId }] : [],
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getWorkspaces", undefined, (draft) => {
              const ws = draft.find((w) => w._id === workspaceId);
              if (ws) ws.apps = data.apps;
            }),
          );
        } catch {
          return;
        }
      },
    }),

    updateWorkspaceSetup: build.mutation<WorkspaceSetupResponse, SetupUpdate>({
      query: setupRequest,
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getWorkspaces", undefined, (draft) => {
              const ws = draft.find((w) => w._id === workspaceId);
              if (!ws) return;
              ws.setup = data.setup;
              ws.apps = data.apps;
            }),
          );
        } catch {
          return;
        }
      },
    }),

    deleteWorkspace: build.mutation<void, string>({
      query: (id) => ({ url: `/api/workspaces/${id}`, method: "DELETE" }),
      // Deleting a workspace takes its sites and their analytics with it.
      invalidatesTags: ["Workspace", "Site", "Stats"],
    }),

    getShare: build.query<ShareState, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/share`,
      providesTags: (_r, _e, workspaceId) => [{ type: "Share", id: workspaceId }],
    }),

    setShare: build.mutation<
      ShareState,
      {
        workspaceId: string;
        enabled: boolean;
        rotate?: boolean;
        panels?: SharePanels;
      }
    >({
      query: ({ workspaceId, enabled, rotate, panels }) => ({
        url: `/api/workspaces/${workspaceId}/share`,
        method: "PUT",
        body: { enabled, rotate, panels },
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Share", id: workspaceId },
      ],
    }),


    writeShareCaption: build.mutation<
      { caption: string },

      { workspaceId: string; platform: string; topic?: string }
    >({
      query: ({ workspaceId, platform, topic }) => ({
        url: `/api/workspaces/${workspaceId}/share/caption`,
        method: "POST",
        body: { platform, ...(topic ? { topic } : {}) },
      }),
    }),


    planScheduledPost: build.mutation<
      {
        /** What Orbit says back — a question, or its summary of the finished post. */
        message: string;
        /** Orbit has everything and is showing the post for confirmation. */
        done: boolean;
        /** Orbit is waiting on an image before it can finish. */
        needsImage: boolean;
        caption: string;
        name: string;
        mode: "once" | "repeat";
        date: string;
        time: string;
        frequency: "daily" | "weekly" | "monthly";
        hour: number;
        minute: number;
        weekday: number;
        dayOfMonth: number;
      },
      {
        workspaceId: string;
        platform: string;
        message: string;
        /** The conversation so far, oldest first, excluding `message`. */
        turns: { role: "user" | "assistant"; content: string }[];
        /** The composer's fields as they stand, so Orbit builds on them. */
        draft: Record<string, unknown>;
        now: string;
        /** The model picked in the chat panel, when there is one. */
        modelId?: string;
      }
    >({
      query: ({ workspaceId, platform, message, turns, draft, now, modelId }) => ({
        url: `/api/workspaces/${workspaceId}/share/plan`,
        method: "POST",
        body: { platform, message, turns, draft, now, ...(modelId ? { modelId } : {}) },
      }),
    }),

    /** Draw an image for the post being planned — same Flux/Cloudinary
     * pipeline as the Orbit assistant's own "draw a picture" mode. */
    planImage: build.mutation<
      { imageUrl: string },
      { workspaceId: string; prompt: string }
    >({
      query: ({ workspaceId, prompt }) => ({
        url: `/api/workspaces/${workspaceId}/share/plan-image`,
        method: "POST",
        body: { prompt },
      }),
    }),

    /**
     * Whether this account has LinkedIn connected, and as whom.
     *
     * Never carries the access token — the server projects a small profile
     * subset by hand, and the token column is excluded at the model level.
     */
    getLinkedInStatus: build.query<LinkedInStatus, string>({
      query: (workspaceId) => `/api/auth/linkedin/status?workspaceId=${encodeURIComponent(workspaceId)}`,
      providesTags: ["LinkedIn"],
    }),

    /**
     * Drop the stored connection. Invalidating the tag is what flips the Share
     * Panel back to "Connect LinkedIn" without a reload.
     */
    disconnectLinkedIn: build.mutation<{ connected: false }, string>({
      query: (workspaceId) => ({
        url: `/api/auth/linkedin?workspaceId=${encodeURIComponent(workspaceId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["LinkedIn"],
    }),

    getFormsApps: build.query<FormsApp[], string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<FormsApp[]>({ workspaceId, path: "/apps" }, queryApi, extra, baseQuery),
      providesTags: ["FormsApps"],
    }),

    getInvoicingProfile: build.query<InvoicingProfileResponse, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        invoicesQuery<InvoicingProfileResponse>({ workspaceId, path: "/settings" }, queryApi, extra, baseQuery),
      providesTags: (_result, _error, workspaceId) => [{ type: "InvoicingProfile", id: workspaceId }],
    }),

    saveInvoicingProfile: build.mutation<InvoicingProfileResponse, { workspaceId: string; profile: InvoicingProfile }>({
      queryFn: ({ workspaceId, profile }, queryApi, extra, baseQuery) =>
        invoicesQuery<InvoicingProfileResponse>(
          { workspaceId, path: "/settings", method: "PUT", body: profile },
          queryApi,
          extra,
          baseQuery,
        ),
      invalidatesTags: (_result, _error, { workspaceId }) => [{ type: "InvoicingProfile", id: workspaceId }],
    }),

    saveFormsApp: build.mutation<
      FormsApp,
      { workspaceId: string; appId: string; values: Record<string, unknown>; enabled?: boolean }
    >({
      queryFn: ({ workspaceId, appId, values, enabled }, queryApi, extra, baseQuery) =>
        formsQuery<FormsApp>(
          { workspaceId, path: `/apps/${encodeURIComponent(appId)}`, method: "PUT", body: { values, enabled } },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getFormsApps", workspaceId, (draft) =>
              draft.map((app) => (app.id === data.id ? data : app)),
            ),
          );
          if (data.category === "email" && data.enabled) dispatch(api.util.invalidateTags(["FormsApps"]));
        } catch {
          return;
        }
      },
    }),

    testFormsApp: build.mutation<FormsAppTestResult, { workspaceId: string; appId: string; to?: string }>({
      queryFn: ({ workspaceId, appId, to }, queryApi, extra, baseQuery) =>
        formsQuery<FormsAppTestResult>(
          { workspaceId, path: `/apps/${encodeURIComponent(appId)}/test`, method: "POST", body: to ? { to } : {} },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getFormsApps", workspaceId, (draft) =>
              draft.map((app) => (app.id === data.app.id ? data.app : app)),
            ),
          );
        } catch {
          return;
        }
      },
    }),

    disconnectFormsApp: build.mutation<FormsApp[], { workspaceId: string; appId: string }>({
      queryFn: ({ workspaceId, appId }, queryApi, extra, baseQuery) =>
        formsQuery<FormsApp[]>(
          { workspaceId, path: `/apps/${encodeURIComponent(appId)}`, method: "DELETE" },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getFormsApps", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    getFormsPayments: build.query<PaymentSettings, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<PaymentSettings>({ workspaceId, path: "/payments" }, queryApi, extra, baseQuery),
      providesTags: ["FormsPayments"],
    }),

    saveFormsPayments: build.mutation<PaymentSettings, { workspaceId: string; input: PaymentSettingsInput }>({
      queryFn: ({ workspaceId, input }, queryApi, extra, baseQuery) =>
        formsQuery<PaymentSettings>(
          { workspaceId, path: "/payments", method: "PUT", body: input },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getFormsPayments", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    testFormsPayments: build.mutation<
      PaymentTestResult,
      { workspaceId: string; mode: PaymentMode; provider: PaymentProvider }
    >({
      queryFn: ({ workspaceId, mode, provider }, queryApi, extra, baseQuery) =>
        formsQuery<PaymentTestResult>(
          { workspaceId, path: "/payments/test", method: "POST", body: { mode, provider } },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getFormsPayments", workspaceId, data.settings));
        } catch {
          return;
        }
      },
    }),

    disconnectFormsPayments: build.mutation<
      PaymentSettings,
      { workspaceId: string; mode: PaymentMode; provider: PaymentProvider }
    >({
      queryFn: ({ workspaceId, mode, provider }, queryApi, extra, baseQuery) =>
        formsQuery<PaymentSettings>(
          { workspaceId, path: `/payments?mode=${mode}&provider=${provider}`, method: "DELETE" },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getFormsPayments", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    getFormsCalendar: build.query<CalendarStatus, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<CalendarStatus>({ workspaceId, path: "/calendar" }, queryApi, extra, baseQuery),
      providesTags: ["FormsCalendar"],
    }),

    getFormsCalendarConnectUrl: build.mutation<{ url: string }, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<{ url: string }>({ workspaceId, path: "/calendar/connect" }, queryApi, extra, baseQuery),
    }),

    disconnectFormsCalendar: build.mutation<CalendarStatus, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<CalendarStatus>({ workspaceId, path: "/calendar", method: "DELETE" }, queryApi, extra, baseQuery),
      async onQueryStarted(workspaceId, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getFormsCalendar", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    getFormsSheets: build.query<SheetsStatus, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<SheetsStatus>({ workspaceId, path: "/sheets" }, queryApi, extra, baseQuery),
      providesTags: ["FormsSheets"],
    }),

    getFormsSheetsConnectUrl: build.mutation<{ url: string }, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<{ url: string }>({ workspaceId, path: "/sheets/connect" }, queryApi, extra, baseQuery),
    }),

    disconnectFormsSheets: build.mutation<SheetsStatus, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<SheetsStatus>({ workspaceId, path: "/sheets", method: "DELETE" }, queryApi, extra, baseQuery),
      async onQueryStarted(workspaceId, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getFormsSheets", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    getFormsWebhook: build.query<{ enabled: boolean }, string>({
      queryFn: (workspaceId, queryApi, extra, baseQuery) =>
        formsQuery<{ enabled: boolean }>({ workspaceId, path: "/webhook-app" }, queryApi, extra, baseQuery),
      providesTags: ["FormsWebhook"],
    }),

    saveFormsWebhook: build.mutation<{ enabled: boolean }, { workspaceId: string; enabled: boolean }>({
      queryFn: ({ workspaceId, enabled }, queryApi, extra, baseQuery) =>
        formsQuery<{ enabled: boolean }>(
          { workspaceId, path: "/webhook-app", method: "PUT", body: { enabled } },
          queryApi,
          extra,
          baseQuery,
        ),
      async onQueryStarted({ workspaceId, enabled }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          api.util.updateQueryData("getFormsWebhook", workspaceId, (draft) => {
            draft.enabled = enabled;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    /**
     * Whether this account has Instagram connected, and as whom.
     *
     * Same contract as the LinkedIn status above: the access token is excluded
     * at the model level and never reaches this response.
     */
    getInstagramStatus: build.query<InstagramStatus, string>({
      query: (workspaceId) => `/api/auth/instagram/status?workspaceId=${encodeURIComponent(workspaceId)}`,
      providesTags: ["Instagram"],
    }),

    /**
     * Drop the stored connection.
     *
     * Also invalidates `ScheduledPost`: the server pauses any Instagram schedule
     * on disconnect, and the list must show that rather than rows still claiming
     * to be active.
     */
    disconnectInstagram: build.mutation<{ connected: false }, string>({
      query: (workspaceId) => ({
        url: `/api/auth/instagram?workspaceId=${encodeURIComponent(workspaceId)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Instagram", "ScheduledPost"],
    }),

    /**
     * Publish the composed post to the user's own LinkedIn feed.
     *
     * The image travels as the same PNG data URL the panel already renders and
     * previews: the card is drawn on a canvas in the browser and never uploaded
     * anywhere, so there is no URL to send instead — and LinkedIn wants the
     * bytes either way. The access token stays on the server; nothing about it
     * is sent from here.
     *
     * Invalidates `LinkedIn` because a rejected token makes the server mark the
     * connection expired, and the panel should pick that up.
     */
    postToLinkedIn: build.mutation<
      { posted: true; postUrl: string | null },
      { workspaceId: string; caption: string; image: string }
    >({
      query: (body) => ({ url: "/api/auth/linkedin/post", method: "POST", body }),
      // `SentPost` too: a share is a publish like any other and is recorded as
      // one, so the Sent tab gains a row the moment this succeeds.
      invalidatesTags: ["LinkedIn", "SentPost"],
    }),

    /**
     * Scheduled LinkedIn posts belonging to the signed-in user.
     *
     * Not workspace-scoped in the URL: a schedule publishes with the user's own
     * LinkedIn token, so the whole set is theirs regardless of which workspace
     * each post is about.
     */
    getScheduledPosts: build.query<ScheduledPostsResponse, string>({
      query: (workspaceId) => `/api/social/posts?workspaceId=${encodeURIComponent(workspaceId)}`,
      providesTags: ["ScheduledPost"],
    }),

    /**
     * Posts that have actually been published, newest first.
     *
     * A separate collection from the schedules above, not a filter over them:
     * a repeating schedule is one row that has published many times, and the
     * Sent tab is a list of those publishes. See `SentPost`.
     *
     * Pages are merged into a single cache entry so "load more" appends rather
     * than replacing the list — `serializeQueryArgs` drops the cursor from the
     * cache key, and `merge` concatenates. Without that, every page would
     * evict the one before it and the list would flicker back to twenty rows.
     */
    getSentPosts: build.query<
      SentPostsResponse,
      { workspaceId: string; cursor?: string; status?: "failed" }
    >({
      query: ({ workspaceId, cursor, status }) => {
        const params = new URLSearchParams({ workspaceId });
        if (cursor) params.set("cursor", cursor);
        if (status) params.set("status", status);
        return `/api/social/posts/sent?${params.toString()}`;
      },
      serializeQueryArgs: ({ queryArgs }) =>
        `sent:${queryArgs.workspaceId}${queryArgs.status ? `:${queryArgs.status}` : ""}`,
      merge: (existing, incoming, { arg }) => {
        // A fetch with no cursor is a refresh of the first page, not a
        // continuation — it replaces the list. Appending it instead would
        // duplicate every row each time a publish invalidated the cache.
        const cursor = arg && "cursor" in arg ? arg.cursor : undefined;
        if (!cursor) return incoming;

        // Deduplicated on id because the cursor is a timestamp: two posts
        // published in the same millisecond would otherwise straddle the page
        // boundary and appear twice.
        const seen = new Set(existing.posts.map((p) => p.id));
        return {
          ...incoming,
          posts: [...existing.posts, ...incoming.posts.filter((p) => !seen.has(p.id))],
        };
      },
      forceRefetch: ({ currentArg, previousArg }) => currentArg !== previousArg,
      providesTags: ["SentPost"],
    }),

    /**
     * Remove one row from the Sent history.
     *
     * The record only — the post stays live on the network. Invalidating
     * `SentPost` refetches the first page rather than splicing the row out
     * locally: the list is paginated and merged, so a local removal would leave
     * the page boundaries wrong until the next fetch anyway.
     */
    deleteSentPost: build.mutation<{ deleted: boolean }, string>({
      query: (id) => ({ url: `/api/social/posts/runs/${id}`, method: "DELETE" }),
      invalidatesTags: ["SentPost"],
    }),

    /**
     * Create a schedule. `image` is a base64 data URL, uploaded to Cloudinary
     * server-side — the same path avatars take.
     */
    createScheduledPost: build.mutation<
      ScheduledPost,
      {
        workspaceId: string; name: string; caption: string; image?: string; images?: string[];
        format?: "feed" | "story";
        /**
         * Which network to publish to. Optional, defaulting to LinkedIn on the
         * server, so a caller that predates Instagram keeps working.
         */
        provider?: PostProvider;
        mode: PostMode;
        /** ISO instant. Required for a one-off, ignored for a repeat. */
        runAt?: string;
        frequency?: PostFrequency; hour?: number; minute?: number;
        timezone: string; weekday?: number; dayOfMonth?: number;
      }
    >({
      query: (body) => ({ url: "/api/social/posts", method: "POST", body }),
      // `Usage` too: creating, deleting or publishing a post changes how many
      // slots are left, and a stale counter would let someone start writing a
      // post the server is about to refuse.
      invalidatesTags: ["ScheduledPost", "Usage"],
    }),

    /** Edit a schedule, including pausing and resuming it. */
    updateScheduledPost: build.mutation<
      ScheduledPost,
      { id: string } & Partial<{
        name: string; caption: string; image: string; images: string[]; status: "active" | "paused";
        mode: PostMode; runAt: string;
        frequency: PostFrequency; hour: number; minute: number;
        timezone: string; weekday: number; dayOfMonth: number;
      }>
    >({
      query: ({ id, ...body }) => ({ url: `/api/social/posts/${id}`, method: "PATCH", body }),
      // `Usage` too: creating, deleting or publishing a post changes how many
      // slots are left, and a stale counter would let someone start writing a
      // post the server is about to refuse.
      invalidatesTags: ["ScheduledPost", "Usage"],
    }),

    deleteScheduledPost: build.mutation<{ deleted: true }, string>({
      query: (id) => ({ url: `/api/social/posts/${id}`, method: "DELETE" }),
      // `Usage` too: creating, deleting or publishing a post changes how many
      // slots are left, and a stale counter would let someone start writing a
      // post the server is about to refuse.
      invalidatesTags: ["ScheduledPost", "Usage"],
    }),

    /**
     * Publish a schedule now, without disturbing its cadence.
     *
     * Returns the updated schedule plus the permalink, so the row can show its
     * new outcome without a refetch — though the tag is invalidated anyway,
     * since `lastRunAt` and the error line are read from the list.
     */
    publishScheduledPost: build.mutation<ScheduledPost & { postUrl: string | null }, string>({
      query: (id) => ({ url: `/api/social/posts/${id}/publish`, method: "POST" }),
      // `Usage` too: creating, deleting or publishing a post changes how many
      // slots are left, and a stale counter would let someone start writing a
      // post the server is about to refuse.
      // `SentPost` because publishing is exactly what adds a row to the Sent
      // tab — without this it would still be showing the previous publish.
      invalidatesTags: ["ScheduledPost", "Usage", "SentPost"],
    }),

    getSites: build.query<Site[], string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/sites`,
      providesTags: (result, _e, workspaceId) => [
        { type: "Site", id: `LIST-${workspaceId}` },
        ...(result ?? []).map((s) => ({ type: "Site" as const, id: s.siteId })),
      ],
    }),

    createSite: build.mutation<
      Site,
      {
        workspaceId: string;
        name: string;
        platform?: "web" | "app";
        domain?: string;
        framework?: string;
        bundleId?: string;
        trackerOptions?: TrackerOptions;
        purpose?: string;
        logoUrl?: string;
      }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/sites`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Site", id: `LIST-${workspaceId}` },
        { type: "Branding", id: workspaceId },
        "Stats",
        "Workspace",
        "Usage",
      ],
    }),

    generateOnboardingCopy: build.mutation<
      { readyHeadline: string; readyDescription: string },
      { workspaceId: string; siteName: string; domain: string; framework: string; purpose: string }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/onboarding-ai/copy`,
        method: "POST",
        body,
      }),
    }),

    updateSiteOptions: build.mutation<
      Site,
      { workspaceId: string; siteId: string; options: TrackerOptions }
    >({
      query: ({ workspaceId, siteId, options }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/options`,
        method: "PATCH",
        body: options,
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Site", id: `LIST-${workspaceId}` },
      ],
    }),

    uploadSiteLogo: build.mutation<{ url: string }, { workspaceId: string; file: string }>({
      query: ({ workspaceId, file }) => ({
        url: `/api/workspaces/${workspaceId}/site-logo`,
        method: "POST",
        body: { file },
      }),
    }),

    updateSite: build.mutation<
      Site,
      { workspaceId: string; siteId: string; name?: string; domain?: string; logoUrl?: string }
    >({
      query: ({ workspaceId, siteId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { workspaceId, logoUrl }) => [
        { type: "Site", id: `LIST-${workspaceId}` },
        ...(logoUrl !== undefined
          ? [
              { type: "Workspace" as const, id: workspaceId },
              { type: "Branding" as const, id: workspaceId },
            ]
          : []),
      ],
    }),

    deleteSite: build.mutation<void, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Site", id: `LIST-${workspaceId}` },
        "Stats",
        "Workspace",
        "Usage",
      ],
    }),

    getStats: build.query<
      Stats,
      {
        workspaceId: string;
        range: string;
        filter?: string;
        sites?: string[];
        from?: string;
        to?: string;
        compare?: CompareMode;
        compareFrom?: string;
        compareTo?: string;
      }
    >({
      query: ({ workspaceId, range, filter, sites, from, to, compare, compareFrom, compareTo }) => {
        const qs = new URLSearchParams({ range });
        if (filter) qs.set("filter", filter);
        // Empty selection means "all sites" — the server defaults to that when
        // the param is absent, so only send it when a subset is chosen.
        if (sites && sites.length) qs.set("sites", sites.join(","));
        if (range === "custom" && from && to) {
          qs.set("from", from);
          qs.set("to", to);
        }
        // "previous" is the server's default; sending it would only make the
        // cache key noisier for the same response.
        if (compare && compare !== "previous") qs.set("compare", compare);
        if (compare === "custom" && compareFrom) {
          qs.set("compareFrom", compareFrom);
          if (compareTo) qs.set("compareTo", compareTo);
        }
        return `/api/workspaces/${workspaceId}/stats?${qs.toString()}`;
      },
      providesTags: (_r, _e, a) => [
        {
          type: "Stats",
          id: `${a.workspaceId}-${a.range}-${a.filter ?? ""}-${(a.sites ?? []).join(",")}-${a.from ?? ""}-${a.to ?? ""}-${a.compare ?? ""}-${a.compareFrom ?? ""}-${a.compareTo ?? ""}`,
        },
      ],
    }),

    /**
     * Visitors online right now, on its own short poll.
     *
     * The figure is in `getStats` too, but that response is the whole dashboard
     * and is refreshed on a slow cycle. A number labelled "online now" that is
     * up to a minute stale reads as broken, so it is fetched separately at a
     * rate the small payload can afford.
     *
     * Untagged on purpose: nothing invalidates it, the poll is what keeps it
     * current, and giving it a Stats tag would drag it into every dashboard
     * mutation's refetch.
     */
    getLive: build.query<
      {
        live: number;
        livePages: { key: string; count: number }[];
        liveCountries: { key: string; count: number }[];
        audience?: LiveAudience;
      },
      { workspaceId: string; filter?: string; sites?: string[] }
    >({
      query: ({ workspaceId, filter, sites }) => {
        const qs = new URLSearchParams();
        if (filter) qs.set("filter", filter);
        if (sites && sites.length) qs.set("sites", sites.join(","));
        const suffix = qs.toString();
        return `/api/workspaces/${workspaceId}/live${suffix ? `?${suffix}` : ""}`;
      },
    }),

    getStatsCompare: build.query<
      { dimension: string; compare: CompareMode; rows: BreakdownComparisonRow[] },
      {
        workspaceId: string;
        dimension: string;
        range: string;
        filter?: string;
        sites?: string[];
        from?: string;
        to?: string;
        compare?: CompareMode;
        compareFrom?: string;
        compareTo?: string;
      }
    >({
      query: ({ workspaceId, dimension, range, filter, sites, from, to, compare, compareFrom, compareTo }) => {
        const qs = new URLSearchParams({ range, dimension });
        if (filter) qs.set("filter", filter);
        if (sites && sites.length) qs.set("sites", sites.join(","));
        if (range === "custom" && from && to) {
          qs.set("from", from);
          qs.set("to", to);
        }
        if (compare && compare !== "previous") qs.set("compare", compare);
        if (compare === "custom" && compareFrom) {
          qs.set("compareFrom", compareFrom);
          if (compareTo) qs.set("compareTo", compareTo);
        }
        return `/api/workspaces/${workspaceId}/stats/compare?${qs.toString()}`;
      },
      providesTags: (_r, _e, a) => [
        {
          type: "Stats",
          id: `compare-${a.workspaceId}-${a.dimension}-${a.range}-${a.filter ?? ""}-${(a.sites ?? []).join(",")}-${a.from ?? ""}-${a.to ?? ""}-${a.compare ?? ""}`,
        },
      ],
    }),

    getInstallStatus: build.query<
      {
        installed: boolean;
        eventCount: number;
        lastEventAt: string | null;
        trackerVersion: number;
        latestTrackerVersion: number;
      },
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/status`,
      providesTags: (_r, _e, { siteId }) => [{ type: "InstallStatus", id: siteId }],
    }),

    computeFunnel: build.mutation<
      FunnelReport,
      {
        workspaceId: string;
        steps: FunnelStepInput[];
        range: string;
        sites?: string[];
        from?: string;
        to?: string;
        compare?: boolean;
      }
    >({
      query: ({ workspaceId, steps, range, sites, from, to, compare }) => ({
        url: `/api/workspaces/${workspaceId}/funnel`,
        method: "POST",
        body: {
          steps,
          range,
          compare: compare ?? true,
          ...(sites && sites.length ? { sites } : {}),
          ...(range === "custom" && from && to ? { from, to } : {}),
        },
      }),
    }),

    getFunnelOverview: build.query<
      FunnelOverviewRow[],
      { workspaceId: string; range: string; from?: string; to?: string; sites?: string[]; compare: boolean }
    >({
      query: ({ workspaceId, range, from, to, sites, compare }) => {
        const params = new URLSearchParams({ range, compare: compare ? "1" : "0" });
        if (range === "custom" && from && to) {
          params.set("from", from);
          params.set("to", to);
        }
        if (sites?.length) params.set("sites", sites.join(","));
        return `/api/workspaces/${workspaceId}/funnels/overview?${params.toString()}`;
      },
      providesTags: ["Funnel"],
    }),

    getFunnels: build.query<SavedFunnel[], string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/funnels`,
      providesTags: ["Funnel"],
    }),

    createFunnel: build.mutation<
      SavedFunnel,
      { workspaceId: string; name: string; steps: FunnelStepInput[] }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/funnels`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Funnel"],
    }),

    updateFunnel: build.mutation<
      SavedFunnel,
      { workspaceId: string; funnelId: string; name: string; steps: FunnelStepInput[] }
    >({
      query: ({ workspaceId, funnelId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/funnels/${funnelId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Funnel"],
    }),

    deleteFunnel: build.mutation<void, { workspaceId: string; funnelId: string }>({
      query: ({ workspaceId, funnelId }) => ({
        url: `/api/workspaces/${workspaceId}/funnels/${funnelId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Funnel"],
    }),

    getUserFlow: build.query<
      { nodes: FlowNode[]; edges: FlowEdge[] },
      { workspaceId: string; range: string; sites?: string[]; from?: string; to?: string }
    >({
      query: ({ workspaceId, range, sites, from, to }) => {
        const qs = new URLSearchParams({ range });
        if (sites && sites.length) qs.set("sites", sites.join(","));
        if (from) qs.set("from", from);
        if (to) qs.set("to", to);
        return `/api/workspaces/${workspaceId}/user-flow?${qs.toString()}`;
      },
      providesTags: (_r, _e, { workspaceId, range, sites }) => [
        { type: "Stats", id: `user-flow-${workspaceId}-${range}-${(sites ?? []).join(",")}` },
      ],
    }),

    getHeatmapPages: build.query<
      HeatmapPagesResponse,
      { workspaceId: string; range: string; device: HeatmapDevice; sites?: string[]; from?: string; to?: string }
    >({
      query: ({ workspaceId, range, device, sites, from, to }) => {
        const qs = new URLSearchParams({ range, device });
        if (sites && sites.length) qs.set("sites", sites.join(","));
        if (from) qs.set("from", from);
        if (to) qs.set("to", to);
        return `/api/workspaces/${workspaceId}/heatmap/pages?${qs.toString()}`;
      },
    }),

    getPageHeatmap: build.query<
      PageHeatmap,
      { workspaceId: string; path: string; range: string; device: HeatmapDevice; sites?: string[]; from?: string; to?: string }
    >({
      query: ({ workspaceId, path, range, device, sites, from, to }) => {
        const qs = new URLSearchParams({ path, range, device });
        if (sites && sites.length) qs.set("sites", sites.join(","));
        if (from) qs.set("from", from);
        if (to) qs.set("to", to);
        return `/api/workspaces/${workspaceId}/heatmap?${qs.toString()}`;
      },
    }),

    getRetention: build.query<
      { weeks: number; cohorts: RetentionCohort[] },
      { workspaceId: string; weeks?: number; sites?: string[] }
    >({
      query: ({ workspaceId, weeks = 6, sites }) => {
        const qs = new URLSearchParams({ weeks: String(weeks) });
        if (sites && sites.length) qs.set("sites", sites.join(","));
        return `/api/workspaces/${workspaceId}/retention?${qs.toString()}`;
      },
      providesTags: (_r, _e, { workspaceId, sites }) => [
        { type: "Stats", id: `retention-${workspaceId}-${(sites ?? []).join(",")}` },
      ],
    }),

    // `layout: null` means the workspace has never been customised, which is
    // different from an empty array (every widget removed on purpose).
    getLayout: build.query<{ layout: Placed[] | null }, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/layout`,
      providesTags: (_r, _e, workspaceId) => [{ type: "Layout", id: workspaceId }],
    }),

    saveLayout: build.mutation<
      { layout: Placed[] },
      { workspaceId: string; layout: Placed[] }
    >({
      query: ({ workspaceId, layout }) => ({
        url: `/api/workspaces/${workspaceId}/layout`,
        method: "PUT",
        body: layout,
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Layout", id: workspaceId },
      ],
    }),

    // `theme: null` means this workspace has never saved an Appearance
    // choice — the client falls back to localStorage, then its own built-in
    // defaults. Shape is untyped (Record<string, unknown>) on purpose: the
    // FE's ThemePrefs is the source of truth for what the keys mean, and the
    // server stores whatever object it's given without validating fields.
    getWorkspaceTheme: build.query<{ theme: Record<string, unknown> | null }, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/theme`,
      providesTags: (_r, _e, workspaceId) => [{ type: "Theme", id: workspaceId }],
    }),

    saveWorkspaceTheme: build.mutation<
      { theme: Record<string, unknown> },
      { workspaceId: string; theme: Record<string, unknown> }
    >({
      query: ({ workspaceId, theme }) => ({
        url: `/api/workspaces/${workspaceId}/theme`,
        method: "PUT",
        body: theme,
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getWorkspaceTheme", workspaceId, (draft) => {
              draft.theme = data.theme;
            }),
          );
        } catch {
          return;
        }
      },
    }),

    saveNavPrefs: build.mutation<{ navPrefs: NavPrefs | null }, { workspaceId: string; navPrefs: NavPrefs }>({
      query: ({ workspaceId, navPrefs }) => ({
        url: `/api/workspaces/${workspaceId}/nav`,
        method: "PUT",
        body: navPrefs,
      }),
    }),

    uploadNavLinkLogo: build.mutation<
      { navPrefs: NavPrefs | null },
      { workspaceId: string; linkId: string; file: string }
    >({
      query: ({ workspaceId, linkId, file }) => ({
        url: `/api/workspaces/${workspaceId}/nav/links/${encodeURIComponent(linkId)}/logo`,
        method: "POST",
        body: { file },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getWorkspaces", undefined, (draft) => {
              const ws = draft.find((w) => w._id === workspaceId);
              if (ws) ws.navPrefs = data.navPrefs;
            }),
          );
        } catch {
          return;
        }
      },
    }),

    clearNavLinkLogo: build.mutation<{ navPrefs: NavPrefs | null }, { workspaceId: string; linkId: string }>({
      query: ({ workspaceId, linkId }) => ({
        url: `/api/workspaces/${workspaceId}/nav/links/${encodeURIComponent(linkId)}/logo`,
        method: "DELETE",
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getWorkspaces", undefined, (draft) => {
              const ws = draft.find((w) => w._id === workspaceId);
              if (ws) ws.navPrefs = data.navPrefs;
            }),
          );
        } catch {
          return;
        }
      },
    }),

    getAdminUsers: build.query<
      AdminUserPage,
      { q?: string; role?: string; audience?: string; page?: number }
    >({
      query: ({ q, role, audience, page }) => {
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (role) p.set("role", role);
        if (audience) p.set("audience", audience);
        if (page && page > 1) p.set("page", String(page));
        const qs = p.toString();
        return `/api/admin/users${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["AdminUser"],
    }),

    setAdminUserRole: build.mutation<
      { id: string; role: Role },
      { userId: string; role: Role; proof?: { password: string } | { code: string } }
    >({
      query: ({ userId, role, proof }) => ({
        url: `/api/admin/users/${userId}/role`,
        method: "PUT",
        body: { role, ...(proof ?? {}) },
      }),
      invalidatesTags: ["AdminUser"],
    }),

    setAdminUserAudience: build.mutation<
      { id: string; audience: UserAudience },
      { userId: string; audience: UserAudience }
    >({
      query: ({ userId, audience }) => ({
        url: `/api/admin/users/${userId}/audience`,
        method: "PUT",
        body: { audience },
      }),
      invalidatesTags: ["AdminUser"],
    }),

    deleteAdminUser: build.mutation<{ ok: true }, string>({
      query: (userId) => ({ url: `/api/admin/users/${userId}`, method: "DELETE" }),
      invalidatesTags: ["AdminUser"],
    }),

    /** Support-side recovery for someone locked out of 2FA with no backup
     * codes left. Turns 2FA off; never reads the secret or the codes. */
    adminReset2fa: build.mutation<{ ok: true }, string>({
      query: (userId) => ({ url: `/api/admin/users/${userId}/2fa/disable`, method: "POST" }),
      invalidatesTags: ["AdminUser"],
    }),

    /** Same recovery for the idle screen lock: clears the PIN and the lock
     * flag so the account opens normally again. */
    adminResetScreenLock: build.mutation<{ ok: true }, string>({
      query: (userId) => ({ url: `/api/admin/users/${userId}/screen-lock/reset`, method: "POST" }),
      invalidatesTags: ["AdminUser"],
    }),

    getAdminUserOverview: build.query<AdminUserOverview, string>({
      query: (userId) => `/api/admin/users/${userId}/overview`,
      providesTags: ["AdminUser"],
    }),

    getAdminUserBilling: build.query<AdminUserBilling, string>({
      query: (userId) => `/api/admin/users/${userId}/billing`,
      providesTags: ["AdminUserBilling"],
    }),

    /** Grant one extra site slot to a workspace. Superadmin-only, support-only
     *  exception — not a customer purchase. */
    grantAdminSiteSlot: build.mutation<{ workspaceId: string; addonSiteSlots: number }, string>({
      query: (workspaceId) => ({ url: `/api/admin/workspaces/${workspaceId}/site-slots`, method: "POST" }),
      invalidatesTags: ["AdminUserBilling"],
    }),

    /**
     * Whether Orbit can run, which models may answer, and the workspace's tier.
     *
     * The list is already filtered server-side to providers that have a key, so
     * the picker never offers something that would fail. Models above the
     * workspace's Orbit plan come back `locked` rather than missing — the picker
     * shows them greyed, because a hidden upgrade sells nothing.
     */
    getOrbitStatus: build.query<
      {
        configured: boolean;
        plan: {
          slug: string;
          name: string;
          tier: "basic" | "standard" | "advanced";
          monthlyQuota: number;
          maxQuestionChars: number;
          /** Whether this plan may ask Orbit to draw a picture. */
          imageGeneration: boolean;
        };
        models: {
          id: string;
          label: string;
          hint: string;
          /** True when the workspace's Orbit plan cannot reach this model. */
          locked: boolean;
          /** The tier that unlocks it, for the upgrade hint. */
          tier: "basic" | "standard" | "advanced";
        }[];
        imageModels?: OrbitImageModelOption[];
      },
      string
    >({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/orbit/status`,
    }),

    /**
     * Ask Orbit a question.
     *
     * The transcript is still sent with every question even though the server
     * now saves it. Storage is a record, not the source of truth: the request
     * carries everything the answer needs, so a database problem costs a saved
     * thread rather than an answer.
     */
    askOrbit: build.mutation<
      {
        reply: string;
        /** What to ask next. Empty when nothing follows. */
        suggestions: string[];
        /**
         * Which model actually answered.
         *
         * Not always the one requested: the server falls through to another
         * when a model is rate-limited, and the UI says so rather than letting
         * a picked model silently not be the one used.
         */
        model: string;
        modelLabel: string;
        /** A generated picture's URL, set only when the question asked for one. */
        imageUrl?: string;
        /**
         * The tenant's 7-day figures as data, set only when this question pulled
         * them into the answer — the same condition that put them in the prose.
         * Shape matches `OrbitDataDigest` on the server; typed loosely here since
         * the panel only ever passes it straight to `DataDigestTable`.
         */
        dataDigest?: unknown;
        /**
         * Questions left this cycle, plan remainder plus purchased credits.
         *
         * Returned with the answer so the panel can count down without a second
         * round trip. Null when the workspace has no subscription row to read.
         */
        remaining: number | null;
        /**
         * The saved thread this landed in.
         *
         * Sent back with the next question to continue the same conversation.
         * Null when the server could not store it, which is not an error — the
         * chat carries on in memory exactly as it did before history existed.
         */
        conversationId: string | null;
      },
      {
        workspaceId: string;
        question: string;
        history: { role: "user" | "assistant"; content: string }[];
        /** Preferred model. The server treats an unknown id as "no preference". */
        model?: string;
        /** The thread to continue. Omitted on the first question of a new one. */
        conversationId?: string;

        image?: string;

        generateImage?: boolean;

        imageModel?: string;

        document?: { name: string; mime: string; data: string };
      }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/ask`,
        method: "POST",
        body,
      }),

      invalidatesTags: ["Usage", "OrbitConversation"],
    }),


    explainMetric: build.mutation<
      { reply: string },
      {
        workspaceId: string;
        siteId: string;
        metric: string;
        range: string;
        from?: string;
        to?: string;
        compare?: string;
        compareFrom?: string;
        compareTo?: string;
      }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/explain`,
        method: "POST",
        body,
      }),
    }),


    askSearchOrbit: build.mutation<
      { reply: string },
      {
        workspaceId: string;
        siteId: string;
        days: number;
        type: SearchType;
        mode: "summary" | "metric" | "question";
        metric?: string;
        question?: string;
        history?: { role: "user" | "assistant"; content: string }[];
        pageUrl?: string;
      }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/search`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Usage"],
    }),

    getOrbitConversations: build.query<
      {
        conversations: {
          id: string;
          title: string;
          messageCount: number;
          lastMessageAt: string;
          lastModelLabel: string;
          createdAt: string;
          /** Who started it, so the list can attribute a colleague's thread. */
          userId: string | null;
        }[];
        /** Pass back as `cursor` to fetch the next page; null at the end. */
        nextCursor: string | null;
      },
      { workspaceId: string; cursor?: string }
    >({
      query: ({ workspaceId, cursor }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/conversations`,
        params: cursor ? { cursor } : undefined,
      }),
      providesTags: ["OrbitConversation"],
    }),


    getOrbitConversation: build.query<
      {
        id: string;
        title: string;
        messageCount: number;
        lastMessageAt: string;
        createdAt: string;
        hasMore: boolean;
        nextBefore: number | null;
        messages: {
          id: string;
          seq: number;
          role: "user" | "assistant";
          content: string;
          imageUrl?: string;
          suggestions: string[];
          dataDigest?: unknown;
          /** True when the turn is a stored error rather than an answer. */
          failed: boolean;
          modelLabel?: string;
          createdAt: string;
        }[];
      },
      { workspaceId: string; conversationId: string; before?: number }
    >({
      query: ({ workspaceId, conversationId, before }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/conversations/${conversationId}`,
        params: typeof before === "number" ? { before } : undefined,
      }),
      providesTags: ["OrbitConversation"],
    }),

    /** Rename a thread — the generated title is only ever the first question. */
    renameOrbitConversation: build.mutation<
      { ok: true },
      { workspaceId: string; conversationId: string; title: string }
    >({
      query: ({ workspaceId, conversationId, title }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/conversations/${conversationId}`,
        method: "PATCH",
        body: { title },
      }),
      invalidatesTags: ["OrbitConversation"],
    }),

    /** Remove a thread from the list. Soft on the server. */
    deleteOrbitConversation: build.mutation<
      { ok: true },
      { workspaceId: string; conversationId: string }
    >({
      query: ({ workspaceId, conversationId }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/conversations/${conversationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["OrbitConversation"],
    }),

    /** Remove several threads at once — the drawer's bulk-select action. */
    bulkDeleteOrbitConversations: build.mutation<
      { ok: true; deleted: number },
      { workspaceId: string; ids: string[] }
    >({
      query: ({ workspaceId, ids }) => ({
        url: `/api/workspaces/${workspaceId}/orbit/conversations/bulk-delete`,
        method: "POST",
        body: { ids },
      }),
      invalidatesTags: ["OrbitConversation"],
    }),

    getEmailStatus: build.query<EmailStatus, void>({
      query: () => "/api/admin/email/status",
    }),

    getEmailTemplates: build.query<{ templates: MailTemplate[] }, void>({
      query: () => "/api/admin/email/templates",
    }),

    previewEmail: build.mutation<
      { subject: string; html: string; sampleName: string },
      {
        subject: string;
        body: string;
        userId?: string;
        /** Render as a recipient with no name on file — the usual case for invites. */
        anonymous?: boolean;
        cta?: { label: string; href: string };
        layout?: MailLayout;
      }
    >({
      query: (payload) => ({ url: "/api/admin/email/preview", method: "POST", body: payload }),
    }),

    getEmailSegments: build.query<{ segments: EmailSegment[] }, void>({
      query: () => "/api/admin/email/segments",
      providesTags: ["EmailSegment"],
    }),

    getEmailRecipients: build.query<{ recipients: EmailRecipient[] }, EmailSegmentId>({
      query: (segment) => `/api/admin/email/recipients?segment=${segment}`,
      providesTags: ["EmailSegment"],
    }),

    sendAdminEmail: build.mutation<
      EmailSendResult,
      {
        subject: string;
        body: string;
        segment?: EmailSegmentId;
        userIds?: string[];
        /** Hand-entered addresses, for people who have no account. Wins over `userIds`. */
        emails?: string[];
        cta?: { label: string; href: string };
        layout?: MailLayout;
        /**
         * Also drop this into the notification panel of every recipient who
         * has an account. Off by default: this endpoint sends cold outreach
         * too, and a campaign aimed at strangers has no business appearing in
         * existing customers' panels.
         */
        notifyInApp?: boolean;
      }
    >({
      query: (payload) => ({ url: "/api/admin/email/send", method: "POST", body: payload }),
      // The send writes a notification row per recipient, so any panel open
      // elsewhere in this session is now stale.
      invalidatesTags: ["Notification", "NotificationCount"],
    }),

    sendTestEmail: build.mutation<
      { ok: true; email: string },
      {
        subject: string;
        body: string;
        cta?: { label: string; href: string };
        layout?: MailLayout;
      }
    >({
      query: (payload) => ({ url: "/api/admin/email/test", method: "POST", body: payload }),
    }),

    getDemoUsage: build.query<DemoUsage, void>({
      query: () => "/api/admin/demo/usage",
      providesTags: ["DemoUsage"],
    }),

    setDemoLimit: build.mutation<{ limit: number }, number>({
      query: (limit) => ({ url: "/api/admin/demo/limit", method: "PUT", body: { limit } }),
      invalidatesTags: ["DemoUsage"],
    }),

    getAdminOpsAlerts: build.query<OpsAlertSettings, void>({
      query: () => "/api/admin/ops-alerts",
      providesTags: ["AdminOpsAlerts"],
    }),

    saveAdminOpsAlerts: build.mutation<OpsAlertSettings, OpsAlertSettingsInput>({
      query: (body) => ({ url: "/api/admin/ops-alerts", method: "PUT", body }),
      invalidatesTags: ["AdminOpsAlerts"],
    }),

    testAdminOpsAlert: build.mutation<{ ok: true }, void>({
      query: () => ({ url: "/api/admin/ops-alerts/test", method: "POST" }),
    }),

    getDbStats: build.query<DbStats, void>({
      query: () => "/api/admin/db/stats",
      providesTags: ["DbStats"],
    }),

    getDbConnections: build.query<DbConnection[], void>({
      query: () => "/api/admin/db/connections",
      providesTags: [{ type: "DbConnection", id: "LIST" }],
    }),

    getDbConnectionStats: build.query<DbStorageStats, string>({
      query: (id) => `/api/admin/db/connections/${id}/stats`,
      providesTags: (_r, _e, id) => [{ type: "DbConnection", id }],
    }),

    addDbConnection: build.mutation<DbConnection, DbConnectionInput>({
      query: (body) => ({ url: "/api/admin/db/connections", method: "POST", body }),
      invalidatesTags: [{ type: "DbConnection", id: "LIST" }],
    }),

    removeDbConnection: build.mutation<{ ok: true }, string>({
      query: (id) => ({ url: `/api/admin/db/connections/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, id) => [{ type: "DbConnection", id: "LIST" }, { type: "DbConnection", id }],
    }),

    getWorkersAiTrend: build.query<{ points: WorkersAiTrendPoint[] }, { range: "today" | "7d" }>({
      query: ({ range }) => ({
        url: "/api/admin/workers-ai/trend",
        params: { range },
      }),
    }),

    getApiKeys: build.query<ApiKey[], string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/keys`,
      providesTags: ["ApiKey"],
    }),

    getApiKeyUsage: build.query<ApiKeyUsage, { workspaceId: string; days: ApiKeyUsageWindow }>({
      query: ({ workspaceId, days }) => `/api/workspaces/${workspaceId}/keys/usage?days=${days}`,
      providesTags: ["ApiKey"],
    }),

    createApiKey: build.mutation<
      ApiKey,
      { workspaceId: string; name: string; expiresInDays: number | null }
    >({
      query: ({ workspaceId, name, expiresInDays }) => ({
        url: `/api/workspaces/${workspaceId}/keys`,
        method: "POST",
        body: { name, expiresInDays },
      }),
      invalidatesTags: ["ApiKey"],
    }),

    renameApiKey: build.mutation<
      Pick<ApiKey, "id" | "name">,
      { workspaceId: string; keyId: string; name: string }
    >({
      query: ({ workspaceId, keyId, name }) => ({
        url: `/api/workspaces/${workspaceId}/keys/${keyId}`,
        method: "PATCH",
        body: { name },
      }),
      invalidatesTags: ["ApiKey"],
    }),

    revokeApiKey: build.mutation<void, { workspaceId: string; keyId: string }>({
      query: ({ workspaceId, keyId }) => ({
        url: `/api/workspaces/${workspaceId}/keys/${keyId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ApiKey"],
    }),

    revealApiKey: build.mutation<
      { id: string; key: string },
      { workspaceId: string; keyId: string; proof: { password: string } | { code: string } }
    >({
      query: ({ workspaceId, keyId, proof }) => ({
        url: `/api/workspaces/${workspaceId}/keys/${keyId}/reveal`,
        method: "POST",
        body: proof,
      }),
    }),

 
    analyzeSeo: build.mutation<
      { report: SeoReport; cached: boolean },
      { workspaceId: string; siteId: string; url?: string; refresh?: boolean }
    >({
      query: ({ workspaceId, siteId, url, refresh }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/analyze${
          refresh ? "?refresh=1" : ""
        }`,
        method: "POST",
        body: { url },
      }),
      // "Usage" because a fresh audit spends a credit — a cached one does not,
      // but invalidating either way costs one cheap request and avoids the
      // counter being right only sometimes.
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }, "Usage"],
    }),

    getSeoReports: build.query<
      SeoReportSummary[],
      { workspaceId: string; siteId: string; limit?: number }
    >({
      query: ({ workspaceId, siteId, limit = 20 }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/reports?limit=${limit}`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }],
    }),

    getSeoPages: build.query<SeoPageList, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) => `/api/workspaces/${workspaceId}/sites/${siteId}/seo/pages`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }],
      keepUnusedDataFor: 600,
    }),

    getSeoPreview: build.query<
      { html: string },
      { workspaceId: string; siteId: string; url: string }
    >({
      query: ({ workspaceId, siteId, url }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/preview?url=${encodeURIComponent(url)}`,
      keepUnusedDataFor: 60,
    }),

    getLatestSeoReport: build.query<
      SeoReport,
      { workspaceId: string; siteId: string; url?: string }
    >({
      query: ({ workspaceId, siteId, url }) => {
        const qs = url ? `?url=${encodeURIComponent(url)}` : "";
        return `/api/workspaces/${workspaceId}/sites/${siteId}/seo/latest${qs}`;
      },
      providesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }],
    }),

    getSeoReport: build.query<
      SeoReport,
      { workspaceId: string; siteId: string; reportId: string }
    >({
      query: ({ workspaceId, siteId, reportId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/reports/${reportId}`,
      providesTags: (_r, _e, { reportId }) => [{ type: "Seo", id: reportId }],
    }),

    deleteSeoReport: build.mutation<
      void,
      { workspaceId: string; siteId: string; reportId: string }
    >({
      query: ({ workspaceId, siteId, reportId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/reports/${reportId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }],
    }),

    getSeoShare: build.query<
      SeoShareState,
      { workspaceId: string; siteId: string; reportId: string }
    >({
      query: ({ workspaceId, siteId, reportId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/reports/${reportId}/share`,
      providesTags: (_r, _e, { reportId }) => [{ type: "Seo", id: `share-${reportId}` }],
    }),

    setSeoShare: build.mutation<
      SeoShareState,
      {
        workspaceId: string;
        siteId: string;
        reportId: string;
        enabled: boolean;
        rotate?: boolean;
        panels?: SeoSharePanels;
      }
    >({
      query: ({ workspaceId, siteId, reportId, enabled, rotate, panels }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/reports/${reportId}/share`,
        method: "PUT",
        body: { enabled, rotate, panels },
      }),
      invalidatesTags: (_r, _e, { reportId, siteId }) => [
        { type: "Seo", id: `share-${reportId}` },
        { type: "Seo", id: `links-${siteId}` },
      ],
    }),

    getSeoShareLinks: build.query<{ links: SeoShareLink[] }, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) => `/api/workspaces/${workspaceId}/sites/${siteId}/seo/share-links`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }, { type: "Seo", id: `links-${siteId}` }],
    }),

    removeSeoAuditPage: build.mutation<void, { workspaceId: string; siteId: string; reportId: string }>({
      query: ({ workspaceId, siteId, reportId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/share-links/${reportId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: siteId }],
    }),

    getSeoSharePanels: build.query<{ panels: SeoSharePanels }, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/seo/share-panels`,
      providesTags: (_r, _e, workspaceId) => [{ type: "Seo", id: `panels-${workspaceId}` }],
    }),

    setSeoSharePanels: build.mutation<{ panels: SeoSharePanels }, { workspaceId: string; panels: SeoSharePanels }>({
      query: ({ workspaceId, panels }) => ({
        url: `/api/workspaces/${workspaceId}/seo/share-panels`,
        method: "PUT",
        body: { panels },
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Seo", id: `panels-${workspaceId}` }],
    }),

    /** The public read-only view — unauthenticated, token is the whole credential. */
    getPublicSeoReport: build.query<PublicSeoReport, { token: string; count?: boolean }>({
      query: ({ token, count }) =>
        `/api/public/seo/${token}${count ? "?count=1" : ""}`,
    }),

    getFieldVitals: build.query<
      SeoFieldVitals,
      { workspaceId: string; siteId: string; days?: number }
    >({
      query: ({ workspaceId, siteId, days = 30 }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/vitals?days=${days}`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: `vitals-${siteId}` }],
    }),

    runCrawl: build.mutation<SeoCrawlReport, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/crawl`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: `crawl-${siteId}` }, "Usage"],
    }),

    getLatestCrawl: build.query<SeoCrawlReport, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/crawl/latest`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Seo", id: `crawl-${siteId}` }],
    }),


    getCompetitors: build.query<SeoCompetitor[], { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),

 
    getCompetitorAnalysis: build.query<
      SeoCompetitorAnalysis,
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/analysis`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),

 
    getCompetitorBriefAvailability: build.query<
      { available: boolean },
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/brief/availability`,
    }),

 
    getCompetitorBrief: build.mutation<
      SeoCompetitorBriefResponse,
      { workspaceId: string; siteId: string; competitorId: string }
    >({
      query: ({ workspaceId, siteId, competitorId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/${competitorId}/brief`,
        method: "POST",
      }),
    }),

    getCompetitorHistory: build.query<
      SeoCompetitorHistoryPoint[],
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/history`,
      providesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),

    addCompetitor: build.mutation<
      SeoCompetitor,
      { workspaceId: string; siteId: string; url: string; label?: string }
    >({
      query: ({ workspaceId, siteId, url, label }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors`,
        method: "POST",
        body: { url, label },
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),

    refreshCompetitor: build.mutation<
      SeoCompetitor,
      { workspaceId: string; siteId: string; competitorId: string }
    >({
      query: ({ workspaceId, siteId, competitorId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/${competitorId}/refresh`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),

    /** Re-fetch every competitor on the site in one call. */
    refreshAllCompetitors: build.mutation<
      { competitors: SeoCompetitor[]; refreshed: number; failed: number },
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/refresh-all`,
        method: "POST",
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),

    deleteCompetitor: build.mutation<
      void,
      { workspaceId: string; siteId: string; competitorId: string }
    >({
      query: ({ workspaceId, siteId, competitorId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/seo/competitors/${competitorId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "Competitor", id: siteId }],
    }),


    getSegments: build.query<Segment[], string>({
      query: (wid) => `/api/workspaces/${wid}/segments`,
      providesTags: ["Segment"],
    }),

    saveSegment: build.mutation<
      Segment,
      { wid: string; name: string; filter: StatsFilter; pinned?: boolean }
    >({
      query: ({ wid, ...body }) => ({
        url: `/api/workspaces/${wid}/segments`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Segment"],
    }),

    updateSegment: build.mutation<
      Segment,
      { wid: string; id: string; name?: string; filter?: StatsFilter; pinned?: boolean }
    >({
      query: ({ wid, id, ...body }) => ({
        url: `/api/workspaces/${wid}/segments/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Segment"],
    }),

    deleteSegment: build.mutation<{ ok: true }, { wid: string; id: string }>({
      query: ({ wid, id }) => ({
        url: `/api/workspaces/${wid}/segments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Segment"],
    }),

    getMarkers: build.query<Marker[], { wid: string; from?: string; to?: string }>({
      query: ({ wid, from, to }) => {
        const qs = new URLSearchParams();
        if (from) qs.set("from", from);
        if (to) qs.set("to", to);
        const suffix = qs.toString() ? `?${qs}` : "";
        return `/api/workspaces/${wid}/markers${suffix}`;
      },
      providesTags: ["Marker"],
    }),

    saveMarker: build.mutation<
      Marker,
      {
        wid: string;
        label: string;
        description?: string;
        kind?: MarkerKind;
        at?: string;
        siteIds?: string[];
      }
    >({
      query: ({ wid, ...body }) => ({
        url: `/api/workspaces/${wid}/markers`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Marker"],
    }),

    updateMarker: build.mutation<
      Marker,
      {
        wid: string;
        id: string;
        label?: string;
        description?: string;
        kind?: MarkerKind;
        at?: string;
        siteIds?: string[];
      }
    >({
      query: ({ wid, id, ...body }) => ({
        url: `/api/workspaces/${wid}/markers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Marker"],
    }),

    deleteMarker: build.mutation<{ ok: true }, { wid: string; id: string }>({
      query: ({ wid, id }) => ({
        url: `/api/workspaces/${wid}/markers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Marker"],
    }),

 
    getBranding: build.query<Branding, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/branding`,
      providesTags: (_r, _e, workspaceId) => [{ type: "Branding", id: workspaceId }],
    }),

    updateBranding: build.mutation<
      Branding,
      { workspaceId: string } & BrandingInput
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/branding`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Branding", id: workspaceId },
        { type: "Workspace", id: workspaceId },
        { type: "Site", id: `LIST-${workspaceId}` },
      ],
    }),


    getMedia: build.query<
      MediaListResult,
      { workspaceId: string; kind?: MediaKind; q?: string; page?: number; perPage?: number }
    >({
      query: ({ workspaceId, ...params }) => ({
        url: `/api/workspaces/${workspaceId}/media`,
        params,
      }),
      providesTags: (_r, _e, { workspaceId }) => [{ type: "Media", id: workspaceId }],
    }),

    uploadMedia: build.mutation<
      { items: MediaAsset[]; failed: { name: string; message: string }[] },
      { workspaceId: string; files: MediaUploadInput[] }
    >({
      query: ({ workspaceId, files }) => ({
        url: `/api/workspaces/${workspaceId}/media`,
        method: "POST",
        body: { files },
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Media", id: workspaceId }],
    }),

    updateMedia: build.mutation<
      MediaAsset,
      { workspaceId: string; id: string; name?: string; alt?: string }
    >({
      query: ({ workspaceId, id, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/media/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Media", id: workspaceId }],
    }),

    deleteMedia: build.mutation<void, { workspaceId: string; id: string }>({
      query: ({ workspaceId, id }) => ({
        url: `/api/workspaces/${workspaceId}/media/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Media", id: workspaceId }],
    }),

    bulkDeleteMedia: build.mutation<
      { deleted: string[] },
      { workspaceId: string; ids: string[] }
    >({
      query: ({ workspaceId, ids }) => ({
        url: `/api/workspaces/${workspaceId}/media/bulk-delete`,
        method: "POST",
        body: { ids },
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Media", id: workspaceId }],
    }),

    /** Everyone in a workspace, the pending invitations, and the caller's own role. */
    getMembers: build.query<MembersResponse, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/members`,
      providesTags: (_r, _e, workspaceId) => [{ type: "Members", id: workspaceId }],
    }),

    inviteMember: build.mutation<
      WorkspaceInvite,
      { workspaceId: string; email: string; role: WorkspaceRole }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/members/invites`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Members", id: workspaceId }],
    }),

    revokeInvite: build.mutation<void, { workspaceId: string; inviteId: string }>({
      query: ({ workspaceId, inviteId }) => ({
        url: `/api/workspaces/${workspaceId}/members/invites/${inviteId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Members", id: workspaceId }],
    }),

    updateMemberRole: build.mutation<
      { id: string; role: WorkspaceRole },
      { workspaceId: string; memberId: string; role: WorkspaceRole }
    >({
      query: ({ workspaceId, memberId, role }) => ({
        url: `/api/workspaces/${workspaceId}/members/${memberId}`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: (_r, _e, { workspaceId }) => [{ type: "Members", id: workspaceId }],
      // The badge flips to the new role on click; if the PATCH is refused it
      // flips back and the caller's toast explains why.
      async onQueryStarted({ workspaceId, memberId, role }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          api.util.updateQueryData("getMembers", workspaceId, (draft) => {
            const member = draft.members.find((m) => m.id === memberId);
            if (member) member.role = role;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),

    /** Remove someone, or leave the workspace yourself. */
    removeMember: build.mutation<void, { workspaceId: string; memberId: string }>({
      query: ({ workspaceId, memberId }) => ({
        url: `/api/workspaces/${workspaceId}/members/${memberId}`,
        method: "DELETE",
      }),
      // Also "Workspace": leaving removes it from your own list entirely.
      invalidatesTags: (_r, _e, { workspaceId }) => [
        { type: "Members", id: workspaceId },
        "Workspace",
      ],
    }),


    /** What an invite link is for. Readable before the recipient signs in. */
    getInvite: build.query<InvitePreview, string>({
      query: (token) => `/api/invites/${token}`,
    }),

    acceptInvite: build.mutation<
      { workspaceId: string; workspaceName: string; role: WorkspaceRole },
      string
    >({
      query: (token) => ({ url: `/api/invites/${token}/accept`, method: "POST" }),
      // The workspace list is what changes — they now have one more.
      invalidatesTags: ["Workspace"],
    }),

    getWorkspaceAudit: build.query<
      WorkspaceAuditPage,
      {
        workspaceId: string;
        category?: AuditCategory | null;
        actor?: string | null;
        page?: number;
        limit?: number;
      }
    >({
      query: ({ workspaceId, category, actor, page, limit }) => {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (actor) params.set("actor", actor);
        if (page) params.set("page", String(page));
        if (limit) params.set("limit", String(limit));
        const qs = params.toString();
        return `/api/workspaces/${workspaceId}/audit${qs ? `?${qs}` : ""}`;
      },
      providesTags: (_r, _e, { workspaceId }) => [{ type: "Audit", id: workspaceId }],
    }),

    getAccountActivity: build.query<AuditPage, { cursor?: string | null } | void>({
      query: (args) => {
        const cursor = args && "cursor" in args ? args.cursor : null;
        return `/api/auth/activity${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`;
      },
      serializeQueryArgs: ({ endpointName }) => endpointName,
      merge: (current, incoming, { arg }) => {
        if (!arg || !("cursor" in arg) || !arg.cursor) return incoming;
        const seen = new Set(current.items.map((i) => i.id));
        current.items.push(...incoming.items.filter((i) => !seen.has(i.id)));
        current.nextCursor = incoming.nextCursor;
      },
      forceRefetch: ({ currentArg, previousArg }) =>
        (currentArg as { cursor?: string } | undefined)?.cursor !==
        (previousArg as { cursor?: string } | undefined)?.cursor,
      providesTags: ["Audit"],
    }),


    getPlans: build.query<Plan[], { currency: Currency; workspaceId?: string | null }>({
      query: ({ currency, workspaceId }) =>
        `/api/billing/plans?currency=${currency}${workspaceId ? `&workspaceId=${workspaceId}` : ""}`,
      providesTags: ["Plan"],
    }),

    getCheckoutPreview: build.query<CheckoutPreview, { workspaceId: string; planSlug: string; cycle: BillingCycle }>({
      query: ({ workspaceId, planSlug, cycle }) =>
        `/api/billing/preview?workspaceId=${workspaceId}&planSlug=${encodeURIComponent(planSlug)}&cycle=${cycle}`,
      providesTags: ["Billing"],
      keepUnusedDataFor: 30,
    }),

    getAddonPacks: build.query<AddonPack[], { currency: Currency }>({
      query: ({ currency }) => `/api/billing/addons?currency=${currency}`,
      providesTags: ["AddonPack"],
    }),

    startSubscription: build.mutation<
      StartSubscriptionResponse,
      {
 
        workspaceId: string;
        planSlug: string;
        cycle: BillingCycle;
        couponCode?: string;
        currency: Currency;
 
        gateway?: PaymentGateway;
 
        phone?: string;
 
        addons?: { slug: string; packs: number }[];
        autoRenew?: boolean;
      }
    >({
      query: (body) => ({ url: "/api/billing/subscribe", method: "POST", body }),
 
      invalidatesTags: (result) =>
        result && "free" in result && result.free
          ? ["Billing", "Usage", "Workspace", "Referral"]
          : [],
    }),

    startAddonPurchase: build.mutation<
      StartAddonPurchaseResponse,
      {
        slug: string;
        workspaceId: string;
        couponCode?: string;
        currency: Currency;
        packs?: number;
        gateway?: PaymentGateway;
        phone?: string;
      }
    >({
      // Credits land on one workspace's subscription, so the purchase names it.
      query: ({ slug, workspaceId, couponCode, currency, packs, gateway, phone }) => ({
        url: `/api/billing/addons/${slug}/purchase`,
        method: "POST",
        body: { workspaceId, couponCode, currency, packs, gateway, phone },
      }),
    }),

    /**
     * Confirm a purchase after checkout — plan or addon, Razorpay or Cashfree.
     * The server looks the order id up in both collections, so the caller does
     * not have to know which it was.
     */
    getAppPrices: build.query<AppPrice[], void>({
      query: () => "/api/billing/apps",
      providesTags: ["Plan"],
    }),

    startAppPurchase: build.mutation<
      StartAppPurchaseResponse,
      {
        appId: PaidAppId;
        workspaceId: string;
        couponCode?: string;
        currency: Currency;
        gateway?: PaymentGateway;
        phone?: string;
      }
    >({
      query: ({ appId, ...body }) => ({ url: `/api/billing/apps/${appId}/purchase`, method: "POST", body }),
      invalidatesTags: (result) => (result && "free" in result ? ["Billing", "Usage", "Workspace", "Referral"] : []),
    }),

    cancelAutoRenew: build.mutation<{ ok: true }, { workspaceId: string }>({
      query: (body) => ({ url: "/api/billing/auto-renew/cancel", method: "POST", body }),
      invalidatesTags: ["Usage", "Billing"],
    }),

    confirmPurchase: build.mutation<
      { ok: true; kind: "plan" | "addon" | "app"; autoRenew?: boolean },
      VerifyPurchaseBody | { gateway: "cashfree"; cf_order_id: string }
    >({
      query: (body) => ({ url: "/api/billing/confirm", method: "POST", body }),
      invalidatesTags: ["Billing", "Usage", "Workspace", "Referral"],
    }),

 
    getInvoices: build.query<Invoice[], { workspaceId: string }>({
      query: ({ workspaceId }) => `/api/billing/invoices?workspaceId=${workspaceId}`,
      providesTags: ["Billing"],
    }),

    /** Preview a coupon's discount against a known amount before checkout starts. */
    checkCoupon: build.mutation<CouponCheckResult, { amount: number; code: string }>({
      query: (body) => ({ url: "/api/billing/coupons/check", method: "POST", body }),
    }),


    getReportSchedules: build.query<{ schedules: ReportSchedule[]; mailConfigured: boolean }, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/reports`,
      providesTags: ["ReportSchedule"],
    }),

    saveReportSchedule: build.mutation<
      ReportSchedule,
      { workspaceId: string; id?: string } & ReportScheduleInput
    >({
      query: ({ workspaceId, id, ...body }) => ({
        url: `/api/workspaces/${workspaceId}/reports${id ? `/${id}` : ""}`,
        method: id ? "PUT" : "POST",
        body,
      }),
      invalidatesTags: ["ReportSchedule"],
    }),

    deleteReportSchedule: build.mutation<void, { workspaceId: string; id: string }>({
      query: ({ workspaceId, id }) => ({
        url: `/api/workspaces/${workspaceId}/reports/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ReportSchedule"],
    }),

    /** Send this report now, to the owner only — a preview, not a way to mail the whole list. */
    testReportSchedule: build.mutation<{ ok: true; sentTo: string[] }, { workspaceId: string; id: string }>({
      query: ({ workspaceId, id }) => ({
        url: `/api/workspaces/${workspaceId}/reports/${id}/test`,
        method: "POST",
      }),
    }),

    getWhatsAppStatus: build.query<WhatsAppStatus, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/whatsapp`,
      providesTags: ["WhatsApp"],
    }),

    setWhatsAppEnabled: build.mutation<WhatsAppStatus, { workspaceId: string; enabled: boolean }>({
      query: ({ workspaceId, enabled }) => ({ url: `/api/workspaces/${workspaceId}/whatsapp`, method: "PUT", body: { enabled } }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getWhatsAppStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    startWhatsAppVerification: build.mutation<
      { phone: string; expiresAt: string },
      { workspaceId: string; phone: string; label: string }
    >({
      query: ({ workspaceId, phone, label }) => ({
        url: `/api/workspaces/${workspaceId}/whatsapp/numbers`,
        method: "POST",
        body: { phone, label },
      }),
    }),

    confirmWhatsAppVerification: build.mutation<WhatsAppStatus, { workspaceId: string; phone: string; code: string }>({
      query: ({ workspaceId, phone, code }) => ({
        url: `/api/workspaces/${workspaceId}/whatsapp/numbers/verify`,
        method: "POST",
        body: { phone, code },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getWhatsAppStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    setWhatsAppFormAlerts: build.mutation<WhatsAppStatus, { workspaceId: string; phone: string; formAlerts: boolean }>({
      query: ({ workspaceId, phone, formAlerts }) => ({
        url: `/api/workspaces/${workspaceId}/whatsapp/numbers/${phone}`,
        method: "PATCH",
        body: { formAlerts },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getWhatsAppStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    removeWhatsAppNumber: build.mutation<WhatsAppStatus, { workspaceId: string; phone: string }>({
      query: ({ workspaceId, phone }) => ({ url: `/api/workspaces/${workspaceId}/whatsapp/numbers/${phone}`, method: "DELETE" }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getWhatsAppStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    sendWhatsAppTest: build.mutation<{ sent: string[]; failed: { phone: string; error: string }[] }, { workspaceId: string }>({
      query: ({ workspaceId }) => ({ url: `/api/workspaces/${workspaceId}/whatsapp/test`, method: "POST" }),
    }),

    testReportWhatsApp: build.mutation<
      { ok: true; sentTo: string[]; failed: { phone: string; error: string }[] },
      { workspaceId: string; id: string }
    >({
      query: ({ workspaceId, id }) => ({
        url: `/api/workspaces/${workspaceId}/reports/${id}/test-whatsapp`,
        method: "POST",
      }),
    }),

    testReportTelegram: build.mutation<{ ok: true; sentTo: string[] }, { workspaceId: string; id: string }>({
      query: ({ workspaceId, id }) => ({
        url: `/api/workspaces/${workspaceId}/reports/${id}/test-telegram`,
        method: "POST",
      }),
    }),

    getTelegramStatus: build.query<TelegramStatus, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/telegram`,
      providesTags: ["Telegram"],
    }),

    createTelegramLink: build.mutation<{ url: string; expiresAt: string }, { workspaceId: string; group: boolean }>({
      query: ({ workspaceId, group }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/link`,
        method: "POST",
        body: { group },
      }),
    }),

    saveTelegramBot: build.mutation<TelegramStatus, { workspaceId: string; token: string }>({
      query: ({ workspaceId, token }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/own-bot`,
        method: "PUT",
        body: { token },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getTelegramStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    removeTelegramBot: build.mutation<TelegramStatus, { workspaceId: string }>({
      query: ({ workspaceId }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/own-bot`,
        method: "DELETE",
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getTelegramStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    findTelegramBotChats: build.mutation<{ chats: TelegramChat[] }, { workspaceId: string }>({
      query: ({ workspaceId }) => `/api/workspaces/${workspaceId}/telegram/own-bot/chats`,
    }),

    addTelegramChat: build.mutation<TelegramStatus, { workspaceId: string; chatId: string }>({
      query: ({ workspaceId, chatId }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/chats`,
        method: "POST",
        body: { chatId },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getTelegramStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    removeTelegramChat: build.mutation<TelegramStatus, { workspaceId: string; chatId: string }>({
      query: ({ workspaceId, chatId }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/chats/${encodeURIComponent(chatId)}`,
        method: "DELETE",
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getTelegramStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    setTelegramFormAlerts: build.mutation<TelegramStatus, { workspaceId: string; chatId: string; formAlerts: boolean }>({
      query: ({ workspaceId, chatId, formAlerts }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/chats/${encodeURIComponent(chatId)}`,
        method: "PATCH",
        body: { formAlerts },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getTelegramStatus", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    sendTelegramTest: build.mutation<{ sent: string[]; failed: { chat: string; error: string }[] }, { workspaceId: string }>({
      query: ({ workspaceId }) => ({
        url: `/api/workspaces/${workspaceId}/telegram/test`,
        method: "POST",
      }),
    }),


    getAdminPlans: build.query<Plan[], void>({
      query: () => "/api/admin/billing/plans",
      providesTags: ["Plan"],
    }),

    /** Price is the only editable field — plans themselves are fixed in backend code. */
    saveAdminPlanPrice: build.mutation<Plan, { slug: string; priceMonthly: CurrencyPrices; priceYearly: CurrencyPrices }>({
      query: ({ slug, ...body }) => ({
        url: `/api/admin/billing/plans/${slug}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Plan"],
    }),

    /** The rate the USD column was last derived from — cached, never fetched live. */
    getAdminFx: build.query<FxStatus, void>({
      query: () => "/api/admin/billing/fx",
      providesTags: ["Fx"],
    }),

    /** Refetch the live rate and recompute every plan's non-INR price from its INR price. */
    syncAdminPlanCurrency: build.mutation<{ snapshot: FxSnapshot; base: Currency; derived: Currency[] }, void>({
      query: () => ({ url: "/api/admin/billing/plans/sync-currency", method: "POST" }),
      invalidatesTags: ["Plan", "Fx"],
    }),

    getAdminAddonPacks: build.query<AddonPack[], void>({
      query: () => "/api/admin/billing/addons",
      providesTags: ["AddonPack"],
    }),

    saveAdminAddonPack: build.mutation<AddonPack, Partial<AddonPack> & { _id?: string }>({
      query: ({ _id, ...body }) => ({
        url: _id ? `/api/admin/billing/addons/${_id}` : "/api/admin/billing/addons",
        method: _id ? "PUT" : "POST",
        body,
      }),
      invalidatesTags: ["AddonPack"],
    }),

    deleteAdminAddonPack: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/billing/addons/${id}`, method: "DELETE" }),
      invalidatesTags: ["AddonPack"],
    }),


    getAdminCoupons: build.query<Coupon[], void>({
      query: () => "/api/admin/billing/coupons",
      providesTags: ["Coupon"],
    }),

    saveAdminCoupon: build.mutation<Coupon, Partial<Coupon> & { _id?: string }>({
      query: ({ _id, ...body }) => ({
        url: _id ? `/api/admin/billing/coupons/${_id}` : "/api/admin/billing/coupons",
        method: _id ? "PUT" : "POST",
        body,
      }),
      invalidatesTags: ["Coupon"],
    }),

    deleteAdminCoupon: build.mutation<void, string>({
      query: (id) => ({ url: `/api/admin/billing/coupons/${id}`, method: "DELETE" }),
      invalidatesTags: ["Coupon"],
    }),

    getMyReferrals: build.query<MyReferrals, void>({
      query: () => "/api/referrals/me",
      providesTags: ["Referral"],
    }),

    claimReferral: build.mutation<{ ok: true }, string>({
      query: (code) => ({ url: "/api/referrals/claim", method: "POST", body: { code } }),
      invalidatesTags: ["Referral"],
    }),

    getAdminReferralSettings: build.query<ReferralSettings, void>({
      query: () => "/api/admin/referrals/settings",
      providesTags: ["AdminReferral"],
    }),

    saveAdminReferralSettings: build.mutation<ReferralSettings, Partial<ReferralSettings>>({
      query: (body) => ({ url: "/api/admin/referrals/settings", method: "PUT", body }),
      invalidatesTags: ["AdminReferral"],
    }),

    getAdminReferralOverview: build.query<ReferralOverview, void>({
      query: () => "/api/admin/referrals/overview",
      providesTags: ["AdminReferral"],
    }),

    getAdminReferrals: build.query<AdminReferralPage, { q?: string; status?: string; page?: number }>({
      query: ({ q, status, page }) => {
        const p = new URLSearchParams();
        if (q) p.set("q", q);
        if (status) p.set("status", status);
        if (page && page > 1) p.set("page", String(page));
        const qs = p.toString();
        return `/api/admin/referrals${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["AdminReferral"],
    }),

    getAdminTopReferrers: build.query<{ referrers: TopReferrer[] }, void>({
      query: () => "/api/admin/referrals/top",
      providesTags: ["AdminReferral"],
    }),

    adminReferralAction: build.mutation<{ ok: true; couponCode?: string }, { id: string; action: "reward" | "reject" | "revoke" }>({
      query: ({ id, action }) => ({ url: `/api/admin/referrals/${id}/${action}`, method: "POST" }),
      invalidatesTags: ["AdminReferral"],
    }),

    setAdminReferralCodeActive: build.mutation<{ ok: true; active: boolean }, { userId: string; active: boolean }>({
      query: ({ userId, active }) => ({ url: `/api/admin/referrals/codes/${userId}`, method: "PUT", body: { active } }),
      invalidatesTags: ["AdminReferral"],
    }),

    // ---- Google Reviews ----

    getGoogleReviewsStatus: build.query<GoogleReviewsStatus, string>({
      query: (workspaceId) => `/api/auth/google-business/workspaces/${workspaceId}/status`,
      providesTags: ["GoogleReviews"],
    }),

    /**
     * The businesses the connected account can see.
     *
     * Not tagged, and so not cached against an invalidation: it is read live
     * from Google at the moment of choosing, and a list cached from an earlier
     * session could offer a location the user no longer manages.
     */
    getGoogleAvailableLocations: build.query<GoogleAvailableLocations, string>({
      query: (workspaceId) =>
        `/api/auth/google-business/workspaces/${workspaceId}/available-locations`,
      keepUnusedDataFor: 0,
    }),

    connectGoogleLocation: build.mutation<
      { location: GoogleReviewLocation; sync?: GoogleSyncResult; syncError?: string },
      { workspaceId: string; googleAccountId: string; googleLocationId: string; title: string; address: string }
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/locations`,
        method: "POST",
        body,
      }),
      // Also invalidates the review list: connecting runs a first sync, so the
      // reviews it pulled must appear without a manual refresh.
      invalidatesTags: ["GoogleReviews", "GoogleReviewList"],
    }),

    syncGoogleLocation: build.mutation<GoogleSyncResult, { workspaceId: string; locationId: string }>({
      query: ({ workspaceId, locationId }) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/locations/${locationId}/sync`,
        method: "POST",
        body: {},
      }),
      invalidatesTags: ["GoogleReviews", "GoogleReviewList"],
    }),

    getGoogleReviews: build.query<GoogleReviewsList, { workspaceId: string; locationId?: string }>({
      query: ({ workspaceId, locationId }) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/reviews`,
        params: locationId ? { locationId } : undefined,
      }),
      providesTags: ["GoogleReviewList"],
    }),

    disconnectGoogleReviews: build.mutation<{ disconnected: boolean }, string>({
      query: (workspaceId) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/connection`,
        method: "DELETE",
      }),
      invalidatesTags: ["GoogleReviews", "GoogleReviewList"],
    }),

    searchGooglePlaces: build.query<{ places: GooglePlaceResult[] }, { workspaceId: string; q: string }>({
      query: ({ workspaceId, q }) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/places/search`,
        params: { q },
      }),
      keepUnusedDataFor: 0,
    }),

    connectGooglePlace: build.mutation<
      { location: GoogleReviewLocation; sync?: GoogleSyncResult; syncError?: string },
      { workspaceId: string } & GooglePlaceResult
    >({
      query: ({ workspaceId, ...body }) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/places/locations`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["GoogleReviews", "GoogleReviewList"],
    }),

    removeGoogleLocation: build.mutation<{ removed: boolean }, { workspaceId: string; locationId: string }>({
      query: ({ workspaceId, locationId }) => ({
        url: `/api/auth/google-business/workspaces/${workspaceId}/locations/${locationId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["GoogleReviews", "GoogleReviewList"],
    }),

    getGoogleAnalyticsStatus: build.query<GoogleAnalyticsStatus, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/google-analytics`,
      providesTags: ["GoogleAnalytics"],
    }),

    setGoogleAnalyticsProperty: build.mutation<
      { propertyId: string; propertyName: string },
      { workspaceId: string; propertyId: string }
    >({
      query: ({ workspaceId, propertyId }) => ({
        url: `/api/workspaces/${workspaceId}/google-analytics/property`,
        method: "PUT",
        body: { propertyId },
      }),
      invalidatesTags: ["GoogleAnalytics", "GoogleAnalyticsReport"],
    }),

    disconnectGoogleAnalytics: build.mutation<{ disconnected: boolean }, string>({
      query: (workspaceId) => ({
        url: `/api/workspaces/${workspaceId}/google-analytics`,
        method: "DELETE",
      }),
      invalidatesTags: ["GoogleAnalytics", "GoogleAnalyticsReport"],
    }),

    getGoogleAnalyticsBoard: build.query<GoogleAnalyticsBoard, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/google-analytics/board`,
      keepUnusedDataFor: 1800,
    }),

    saveGoogleAnalyticsBoard: build.mutation<
      GoogleAnalyticsBoard,
      { workspaceId: string; layout: Record<string, unknown> | null }
    >({
      query: ({ workspaceId, layout }) => ({
        url: `/api/workspaces/${workspaceId}/google-analytics/board`,
        method: "PUT",
        body: { layout },
      }),
      async onQueryStarted({ workspaceId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getGoogleAnalyticsBoard", workspaceId, data));
        } catch {
          return;
        }
      },
    }),

    getGoogleAnalyticsOverview: build.query<
      GoogleAnalyticsOverview,
      { workspaceId: string; days: number; start?: string; end?: string; filter?: string; refresh?: boolean }
    >({
      query: ({ workspaceId, days, start, end, filter, refresh }) => ({
        url: `/api/workspaces/${workspaceId}/google-analytics/overview`,
        params: { days, start, end, filter: filter || undefined, refresh: refresh ? 1 : undefined },
      }),
      serializeQueryArgs: ({ queryArgs }) => ({ ...queryArgs, refresh: undefined }),
      keepUnusedDataFor: 1800,
      providesTags: ["GoogleAnalyticsReport"],
    }),

    getGoogleAnalyticsReports: build.query<GoogleAnalyticsReports, GaReportsArgs>({
      queryFn: (args, queryApi, extra, baseQuery) => gaReportsQuery(args, queryApi, extra, baseQuery),
      serializeQueryArgs: ({ queryArgs }) => gaReportsCacheKey(queryArgs),
      merge: mergeGaReports,
      forceRefetch: ({ currentArg, endpointState }) =>
        Boolean(currentArg) &&
        missingReportKeys(currentArg!.dims, endpointState?.data as GoogleAnalyticsReports | undefined).length > 0,
      keepUnusedDataFor: 1800,
      providesTags: ["GoogleAnalyticsReport"],
    }),

    getGoogleAnalyticsRealtime: build.query<GoogleAnalyticsRealtime, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/google-analytics/realtime`,
      providesTags: ["GoogleAnalyticsReport"],
    }),

    getGoogleAnalyticsFields: build.query<GoogleAnalyticsFields, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/google-analytics/fields`,
      keepUnusedDataFor: 3600,
      providesTags: ["GoogleAnalytics"],
    }),

    getSearchConsoleStatus: build.query<SearchConsoleStatus, string>({
      query: (workspaceId) => `/api/workspaces/${workspaceId}/search-console`,
      providesTags: ["SearchConsole"],
    }),

    getSearchConsoleProperties: build.query<
      SearchConsoleProperties,
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/properties`,
      keepUnusedDataFor: 0,
    }),

    linkSearchConsoleProperty: build.mutation<
      { siteId: string; propertyUrl: string },
      { workspaceId: string; siteId: string; propertyUrl: string }
    >({
      query: ({ workspaceId, siteId, propertyUrl }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console`,
        method: "PUT",
        body: { propertyUrl },
      }),
      invalidatesTags: ["SearchConsole", "SearchPerformance"],
    }),

    unlinkSearchConsoleProperty: build.mutation<
      { unlinked: boolean },
      { workspaceId: string; siteId: string }
    >({
      query: ({ workspaceId, siteId }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console`,
        method: "DELETE",
      }),
      invalidatesTags: ["SearchConsole", "SearchPerformance"],
    }),

    disconnectSearchConsole: build.mutation<{ disconnected: boolean }, string>({
      query: (workspaceId) => ({
        url: `/api/workspaces/${workspaceId}/search-console`,
        method: "DELETE",
      }),
      invalidatesTags: ["SearchConsole", "SearchPerformance"],
    }),

    getSearchPerformance: build.query<
      SearchPerformance,
      { workspaceId: string; siteId: string; days: number; type: SearchType; filters?: SearchFilter[] }
    >({
      query: ({ workspaceId, siteId, days, type, filters }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/performance`,
        params: { days, type, ...filterParam(filters) },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchBreakdown: build.query<
      SearchBreakdown,
      {
        workspaceId: string;
        siteId: string;
        dimension: SearchBreakdownDimension;
        days: number;
        type: SearchType;
        page?: number;
        pageSize?: number;
        sort?: SearchBreakdownSort;
        dir?: "asc" | "desc";
        q?: string;
        filters?: SearchFilter[];
      }
    >({
      query: ({ workspaceId, siteId, filters, ...params }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/breakdown`,
        params: { ...params, ...filterParam(filters) },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchInsights: build.query<
      SearchInsights,
      { workspaceId: string; siteId: string; days: number; type: SearchType; filters?: SearchFilter[] }
    >({
      query: ({ workspaceId, siteId, days, type, filters }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/insights`,
        params: { days, type, ...filterParam(filters) },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchKeywords: build.query<
      SearchTrackedKeywords,
      { workspaceId: string; siteId: string; days: number; type: SearchType }
    >({
      query: ({ workspaceId, siteId, days, type }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/keywords`,
        params: { days, type },
      }),
      providesTags: (_r, _e, { siteId }) => [
        { type: "SearchPerformance", id: siteId },
        { type: "SearchKeywords", id: siteId },
      ],
    }),

    saveSearchKeywords: build.mutation<
      { queries: string[]; limit: number },
      { workspaceId: string; siteId: string; queries: string[] }
    >({
      query: ({ workspaceId, siteId, queries }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/keywords`,
        method: "PUT",
        body: { queries },
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "SearchKeywords", id: siteId }],
    }),

    trackSearchKeyword: build.mutation<
      { queries: string[]; limit: number; added: boolean },
      { workspaceId: string; siteId: string; query: string }
    >({
      query: ({ workspaceId, siteId, query }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/keywords`,
        method: "POST",
        body: { query },
      }),
      invalidatesTags: (r, _e, { siteId }) => (r?.added ? [{ type: "SearchKeywords", id: siteId }] : []),
    }),

    getSearchCompeting: build.query<
      SearchCompetingPages,
      { workspaceId: string; siteId: string; days: number; type: SearchType }
    >({
      query: ({ workspaceId, siteId, days, type }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/competing`,
        params: { days, type },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchDrilldown: build.query<
      SearchDrilldown,
      {
        workspaceId: string;
        siteId: string;
        dimension: "query" | "page";
        value: string;
        days: number;
        type: SearchType;
        filters?: SearchFilter[];
      }
    >({
      query: ({ workspaceId, siteId, filters, ...params }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/drilldown`,
        params: { ...params, ...filterParam(filters) },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchInspection: build.query<SearchInspection, { workspaceId: string; siteId: string; url: string }>({
      query: ({ workspaceId, siteId, url }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/inspection`,
        params: { url },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchHourly: build.query<
      SearchHourly,
      { workspaceId: string; siteId: string; type: SearchType; filters?: SearchFilter[] }
    >({
      query: ({ workspaceId, siteId, type, filters }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/hourly`,
        params: { type, ...filterParam(filters) },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchWebVitals: build.query<
      SearchWebVitals,
      { workspaceId: string; siteId: string; device: SearchVitalsDevice }
    >({
      query: ({ workspaceId, siteId, device }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/vitals`,
        params: { device },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchPageVitals: build.query<
      SearchPageVitals,
      { workspaceId: string; siteId: string; device: SearchVitalsDevice }
    >({
      query: ({ workspaceId, siteId, device }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/vitals/pages`,
        params: { device },
      }),
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    getSearchIndexing: build.query<SearchIndexing, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/indexing`,
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    checkSearchIndexing: build.mutation<
      SearchIndexCheckRun,
      { workspaceId: string; siteId: string; count: number }
    >({
      query: ({ workspaceId, siteId, count }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/indexing/check`,
        method: "POST",
        body: { count },
      }),
      async onQueryStarted({ workspaceId, siteId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            api.util.updateQueryData("getSearchIndexing", { workspaceId, siteId }, (draft) => {
              for (const { url, ...check } of data.checks) {
                const page = draft.pages.find((p) => p.url === url);
                if (page) page.check = check;
              }
            }),
          );
        } catch {
          return;
        }
      },
    }),

    getSearchSitemaps: build.query<SearchSitemaps, { workspaceId: string; siteId: string }>({
      query: ({ workspaceId, siteId }) =>
        `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/sitemaps`,
      providesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),

    submitSearchSitemap: build.mutation<SearchSitemaps, { workspaceId: string; siteId: string; url: string }>({
      query: ({ workspaceId, siteId, url }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/sitemaps`,
        method: "POST",
        body: { url },
      }),
      async onQueryStarted({ workspaceId, siteId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getSearchSitemaps", { workspaceId, siteId }, data));
        } catch {
          return;
        }
      },
    }),

    removeSearchSitemap: build.mutation<SearchSitemaps, { workspaceId: string; siteId: string; url: string }>({
      query: ({ workspaceId, siteId, url }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/sitemaps`,
        method: "DELETE",
        params: { url },
      }),
      async onQueryStarted({ workspaceId, siteId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(api.util.upsertQueryData("getSearchSitemaps", { workspaceId, siteId }, data));
        } catch {
          return;
        }
      },
    }),

    refreshSearchPerformance: build.mutation<
      SearchPerformance,
      { workspaceId: string; siteId: string; days: number; type: SearchType }
    >({
      query: ({ workspaceId, siteId, days, type }) => ({
        url: `/api/workspaces/${workspaceId}/sites/${siteId}/search-console/refresh`,
        method: "POST",
        body: { days, type },
      }),
      invalidatesTags: (_r, _e, { siteId }) => [{ type: "SearchPerformance", id: siteId }],
    }),
  }),
});

export const {
  useGetWorkspacesQuery,
  useGetWorkspaceUsageQuery,
  useGetWorkspaceUsageHistoryQuery,
  useCreateWorkspaceMutation,
  useRenameWorkspaceMutation,
  useDeleteWorkspaceMutation,
  useUpdateWorkspaceSetupMutation,
  useGetShareQuery,
  useSetShareMutation,
  useWriteShareCaptionMutation,
  usePlanScheduledPostMutation,
  usePlanImageMutation,
  useGetLinkedInStatusQuery,
  useGetInstagramStatusQuery,
  useDisconnectInstagramMutation,
  useDisconnectLinkedInMutation,
  useGetFormsAppsQuery,
  useSaveFormsAppMutation,
  useGetInvoicingProfileQuery,
  useSaveInvoicingProfileMutation,
  useTestFormsAppMutation,
  useDisconnectFormsAppMutation,
  useGetFormsPaymentsQuery,
  useSaveFormsPaymentsMutation,
  useTestFormsPaymentsMutation,
  useDisconnectFormsPaymentsMutation,
  useGetFormsCalendarQuery,
  useGetFormsCalendarConnectUrlMutation,
  useDisconnectFormsCalendarMutation,
  useGetFormsSheetsQuery,
  useGetFormsSheetsConnectUrlMutation,
  useDisconnectFormsSheetsMutation,
  useGetFormsWebhookQuery,
  useSaveFormsWebhookMutation,
  usePostToLinkedInMutation,
  useGetScheduledPostsQuery,
  useGetSentPostsQuery,
  useDeleteSentPostMutation,
  useCreateScheduledPostMutation,
  useUpdateScheduledPostMutation,
  useDeleteScheduledPostMutation,
  usePublishScheduledPostMutation,
  useGetSitesQuery,
  useCreateSiteMutation,
  useGenerateOnboardingCopyMutation,
  useUpdateSiteOptionsMutation,
  useUpdateSiteMutation,
  useUploadSiteLogoMutation,
  useDeleteSiteMutation,
  useGetStatsQuery,
  useGetLiveQuery,
  useGetStatsCompareQuery,
  useComputeFunnelMutation,
  useGetFunnelOverviewQuery,
  useGetFunnelsQuery,
  useCreateFunnelMutation,
  useUpdateFunnelMutation,
  useDeleteFunnelMutation,
  useGetUserFlowQuery,
  useGetHeatmapPagesQuery,
  useGetPageHeatmapQuery,
  useGetRetentionQuery,
  useGetInstallStatusQuery,
  useLazyGetInstallStatusQuery,
  useGetLayoutQuery,
  useSaveLayoutMutation,
  useGetWorkspaceThemeQuery,
  useSaveWorkspaceThemeMutation,
  useSaveNavPrefsMutation,
  useUploadNavLinkLogoMutation,
  useClearNavLinkLogoMutation,
  useGetAdminUsersQuery,
  useDeleteAdminUserMutation,
  useSetAdminUserRoleMutation,
  useSetAdminUserAudienceMutation,
  useAdminReset2faMutation,
  useAdminResetScreenLockMutation,
  useGetAdminUserBillingQuery,
  useGetAdminUserOverviewQuery,
  useGrantAdminSiteSlotMutation,
  useGetOrbitStatusQuery,
  useAskOrbitMutation,
  useExplainMetricMutation,
  useGetOrbitConversationsQuery,
  useLazyGetOrbitConversationsQuery,
  useLazyGetOrbitConversationQuery,
  useRenameOrbitConversationMutation,
  useDeleteOrbitConversationMutation,
  useBulkDeleteOrbitConversationsMutation,
  useGetGoogleReviewsStatusQuery,
  useGetGoogleAvailableLocationsQuery,
  useConnectGoogleLocationMutation,
  useSyncGoogleLocationMutation,
  useGetGoogleReviewsQuery,
  useDisconnectGoogleReviewsMutation,
  useSearchGooglePlacesQuery,
  useConnectGooglePlaceMutation,
  useRemoveGoogleLocationMutation,
  useGetGoogleAnalyticsStatusQuery,
  useSetGoogleAnalyticsPropertyMutation,
  useDisconnectGoogleAnalyticsMutation,
  useGetGoogleAnalyticsOverviewQuery,
  useGetGoogleAnalyticsBoardQuery,
  useSaveGoogleAnalyticsBoardMutation,
  useGetGoogleAnalyticsRealtimeQuery,
  useGetGoogleAnalyticsReportsQuery,
  useGetGoogleAnalyticsFieldsQuery,
  useGetSearchConsoleStatusQuery,
  useGetSearchConsolePropertiesQuery,
  useLinkSearchConsolePropertyMutation,
  useUnlinkSearchConsolePropertyMutation,
  useDisconnectSearchConsoleMutation,
  useGetSearchPerformanceQuery,
  useRefreshSearchPerformanceMutation,
  useGetSearchBreakdownQuery,
  useGetSearchSitemapsQuery,
  useGetSearchHourlyQuery,
  useGetSearchWebVitalsQuery,
  useGetSearchPageVitalsQuery,
  useGetSearchIndexingQuery,
  useCheckSearchIndexingMutation,
  useSubmitSearchSitemapMutation,
  useRemoveSearchSitemapMutation,
  useGetSearchInspectionQuery,
  useAskSearchOrbitMutation,
  useGetSearchInsightsQuery,
  useGetSearchKeywordsQuery,
  useSaveSearchKeywordsMutation,
  useTrackSearchKeywordMutation,
  useGetSearchCompetingQuery,
  useGetSearchDrilldownQuery,
  useGetEmailStatusQuery,
  useGetEmailSegmentsQuery,
  useGetEmailTemplatesQuery,
  usePreviewEmailMutation,
  useGetEmailRecipientsQuery,
  useSendAdminEmailMutation,
  useSendTestEmailMutation,
  useGetApiKeysQuery,
  useGetApiKeyUsageQuery,
  useCreateApiKeyMutation,
  useRenameApiKeyMutation,
  useRevokeApiKeyMutation,
  useRevealApiKeyMutation,
  useAnalyzeSeoMutation,
  useGetSeoReportsQuery,
  useGetSeoPagesQuery,
  useGetLatestSeoReportQuery,
  useGetSeoPreviewQuery,
  useGetSeoReportQuery,
  useDeleteSeoReportMutation,
  useGetSeoShareQuery,
  useSetSeoShareMutation,
  useGetSeoShareLinksQuery,
  useRemoveSeoAuditPageMutation,
  useGetSeoSharePanelsQuery,
  useSetSeoSharePanelsMutation,
  useGetPublicSeoReportQuery,
  useGetDemoUsageQuery,
  useSetDemoLimitMutation,
  useGetDbStatsQuery,
  useGetDbConnectionsQuery,
  useGetDbConnectionStatsQuery,
  useAddDbConnectionMutation,
  useRemoveDbConnectionMutation,
  useGetWorkersAiTrendQuery,
  useGetCompetitorsQuery,
  useGetCompetitorAnalysisQuery,
  useGetCompetitorHistoryQuery,
  useGetCompetitorBriefAvailabilityQuery,
  useGetCompetitorBriefMutation,
  useAddCompetitorMutation,
  useRefreshCompetitorMutation,
  useRefreshAllCompetitorsMutation,
  useDeleteCompetitorMutation,
  useGetFieldVitalsQuery,
  useRunCrawlMutation,
  useGetLatestCrawlQuery,
  useGetMediaQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
  useBulkDeleteMediaMutation,
  useGetBrandingQuery,
  useUpdateBrandingMutation,
  useGetMembersQuery,
  useInviteMemberMutation,
  useRevokeInviteMutation,
  useUpdateMemberRoleMutation,
  useRemoveMemberMutation,
  useGetInviteQuery,
  useAcceptInviteMutation,
  useGetWorkspaceAuditQuery,
  useGetAccountActivityQuery,
  useGetPlansQuery,
  useGetAddonPacksQuery,
  useGetCheckoutPreviewQuery,
  useStartSubscriptionMutation,
  useConfirmPurchaseMutation,
  useCancelAutoRenewMutation,
  useGetAppPricesQuery,
  useStartAppPurchaseMutation,
  useStartAddonPurchaseMutation,
  useGetAdminPlansQuery,
  useSaveAdminPlanPriceMutation,
  useGetReportSchedulesQuery,
  useSaveReportScheduleMutation,
  useDeleteReportScheduleMutation,
  useTestReportScheduleMutation,
  useGetWhatsAppStatusQuery,
  useTestReportWhatsAppMutation,
  useSetWhatsAppEnabledMutation,
  useStartWhatsAppVerificationMutation,
  useConfirmWhatsAppVerificationMutation,
  useSetWhatsAppFormAlertsMutation,
  useRemoveWhatsAppNumberMutation,
  useSendWhatsAppTestMutation,
  useTestReportTelegramMutation,
  useGetTelegramStatusQuery,
  useCreateTelegramLinkMutation,
  useSaveTelegramBotMutation,
  useRemoveTelegramBotMutation,
  useFindTelegramBotChatsMutation,
  useAddTelegramChatMutation,
  useRemoveTelegramChatMutation,
  useSetWorkspaceAppMutation,
  useSetTelegramFormAlertsMutation,
  useSendTelegramTestMutation,
  useGetAdminFxQuery,
  useSyncAdminPlanCurrencyMutation,
  useGetAdminAddonPacksQuery,
  useSaveAdminAddonPackMutation,
  useDeleteAdminAddonPackMutation,
  useCheckCouponMutation,
  useGetInvoicesQuery,
  useGetSegmentsQuery,
  useSaveSegmentMutation,
  useUpdateSegmentMutation,
  useDeleteSegmentMutation,
  useGetMarkersQuery,
  useSaveMarkerMutation,
  useUpdateMarkerMutation,
  useDeleteMarkerMutation,
  useGetAdminCouponsQuery,
  useSaveAdminCouponMutation,
  useDeleteAdminCouponMutation,
  useGetMyReferralsQuery,
  useClaimReferralMutation,
  useGetAdminReferralSettingsQuery,
  useSaveAdminReferralSettingsMutation,
  useGetAdminOpsAlertsQuery,
  useSaveAdminOpsAlertsMutation,
  useTestAdminOpsAlertMutation,
  useGetAdminReferralOverviewQuery,
  useGetAdminReferralsQuery,
  useGetAdminTopReferrersQuery,
  useAdminReferralActionMutation,
  useSetAdminReferralCodeActiveMutation,
  useGetNotificationCountQuery,
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useMarkNotificationsSeenMutation,
  useMarkNotificationsReadMutation,
  useMarkNotificationUnreadMutation,
  useMarkAllNotificationsReadMutation,
  useDeleteNotificationsMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferenceMutation,
  useSubscribeToPushMutation,
  useUnsubscribeFromPushMutation,
  useSendTestPushMutation,
} = api;
