import { isConstrainedNetwork, onIdle } from "@/shared/lib/idle";

const importSettings = () => import("@/features/settings/SettingsDialog");
const withSettings = (load: () => Promise<unknown>) => () => Promise.all([importSettings(), load()]);

/**
 * Warms a route's lazy chunk before the user clicks it.
 *
 * The routes in `App.tsx` are `React.lazy`, so their JavaScript is only fetched
 * on navigation — the first visit to a page pays a chunk download before it can
 * render. Calling `prefetchRoute` on link hover or focus kicks that same
 * `import()` early, so by click time the chunk is usually already parsed and the
 * page swaps in with no wait.
 *
 * The importers here must be the exact same module specifiers as the `lazy()`
 * calls in `App.tsx` — the bundler keys its chunk map on the string, so a
 * mismatch would fetch a second copy instead of priming the first.
 *
 * Each import fires at most once: the browser caches the module, and the guard
 * set keeps a slow hover from queueing duplicates.
 */
const importers: Record<string, () => Promise<unknown>> = {
  "/app/orbit": () => import("@/features/orbit/pages/Orbit"),
  "/app/analytics": () => import("@/features/analytics/pages/Analytics"),
  "/app/dashboards": () => import("@/features/dashboards/pages/Dashboards"),
  "/app/goals": () => import("@/features/goals/pages/Goals"),
  "/app/funnels": () => import("@/features/funnels/pages/Funnels"),
  "/app/funnels/new": () => import("@/features/funnels/pages/FunnelEdit"),
  // "/app/popups": () => import("@/features/popups/pages/Popups"),
  // "/app/popups/new": () => import("@/features/popups/pages/PopupStudio"),
  "/app/bio": () => import("@/features/bio/pages/BioPages"),
  "/app/bio/new": () => import("@/features/bio/pages/BioStudio"),
  "/app/bio/stats": () => import("@/features/bio/pages/BioStats"),
  "/app/seo": () => import("@/features/seo/pages/Seo"),
  "/app/search-visibility": () => import("@/features/searchConsole/pages/SearchConsole"),
  "/app/search-visibility/page": () => import("@/features/searchConsole/pages/SearchConsolePageDetail"),
  "/app/search-console": () => import("@/features/searchConsole/pages/SearchConsole"),
  "/app/search-console/page": () => import("@/features/searchConsole/pages/SearchConsolePageDetail"),
  "/app/google-analytics": () => import("@/features/googleAnalytics/pages/GoogleAnalytics"),
  "/app/compare": () => import("@/features/compare/pages/Compare"),
  "/app/tasks": () => import("@/features/tasks/pages/Tasks"),
  "/app/campaigns": () => import("@/features/campaigns/pages/Campaigns"),
  "/app/campaigns/new": () => import("@/features/campaigns/pages/CampaignEditor"),
  "/app/campaigns/templates": () => import("@/features/campaigns/pages/CampaignTemplates"),
  "/app/campaigns/view": () => import("@/features/campaigns/pages/CampaignDetail"),
  "/app/growth-radar": () => import("@/features/growthRadar/pages/GrowthRadar"),
  "/app/growth-radar/view": () => import("@/features/growthRadar/pages/RadarOpportunity"),
  // "/app/insights": () => import("@/features/insights/pages/Insights"),
  // "/app/experiments": () => import("@/features/experiments/pages/Experiments"),
  // "/app/experiments/new": () => import("@/features/experiments/pages/ExperimentEditor"),
  // "/app/experiments/view": () => import("@/features/experiments/pages/ExperimentDetail"),
  "/app/workspaces": () => import("@/features/workspace/pages/Workspaces"),
  "/app/install": () => import("@/features/workspace/pages/InstallSite"),
  "/app/members": withSettings(() => import("@/features/workspace/components/members/MembersSection")),
  "/app/audit-log": () => import("@/features/audit/pages/AuditLog"),
  "/app/branding": withSettings(() => import("@/features/branding/components/BrandingSection")),
  "/app/media": () => import("@/features/media/pages/MediaLibrary"),
  "/connect/authorize": () => import("@/features/connectors/pages/ConnectAuthorize"),
  "/app/reports": () => import("@/features/reports/pages"),
  "/app/social": () => import("@/features/social/pages/SocialPosts"),
  "/app/lead-capture": () => import("@/features/leadCapture/pages/LeadCapture"),
  "/app/lead-insights": () => import("@/features/leadCapture/pages/FormAnalytics"),
  "/app/lead-sources": () => import("@/features/leadCapture/pages/LeadSources"),
  "/app/revenue": () => import("@/features/revenue/pages/Revenue"),
  "/app/bookings": () => import("@/features/leadCapture/pages/Bookings"),
  "/app/invoices": () => import("@/features/invoices/pages/Invoices"),
  "/app/link": () => import("@/features/customLinks/pages/LinkFrame"),
  "/app/why-quantalog": () => import("@/features/about/pages/WhyQuantalog"),
  "/app/developers": () => import("@/features/support/pages/Developers"),
  "/app/support": () => import("@/features/helpdesk/pages/HelpCentre"),
  "/app/support-desk": () => import("@/features/helpdesk/pages/SupportDesk"),
  "/app/settings": importSettings,
  "/app/apps": () => import("@/features/integrations/pages/Apps"),
  "/app/billing": () => import("@/features/billing/pages/Billing"),
  "/app/billing/plans": () => import("@/features/billing/pages/ComparePlans"),
  "/app/admin-tools": () => import("@/features/admin/pages/AdminTools"),
  "/app/admin-tools/users": () => import("@/features/admin/pages/AdminUserDetail"),
};

const pending = new Map<string, Promise<void>>();

export function prefetchRoute(to: string): Promise<void> {
  const exact = to.split(/[?#]/)[0];
  const path = exact.startsWith("/app/link/")
    ? "/app/link"
    : /^\/app\/seo\/[a-z]+$/.test(exact)
      ? "/app/seo"
    : exact === "/app/settings/members" || exact === "/app/settings/branding"
      ? exact.replace("/settings", "")
    : exact.startsWith("/app/settings/")
      ? "/app/settings"
    : exact.startsWith("/app/support/")
      ? "/app/support"
    : exact.startsWith("/app/support-desk/")
      ? "/app/support-desk"
    : exact.startsWith("/app/popups/")
      ? "/app/popups/new"
    : exact.startsWith("/app/bio/") && exact.endsWith("/stats")
      ? "/app/bio/stats"
    : exact.startsWith("/app/bio/")
      ? "/app/bio/new"
    : exact === "/app/campaigns/new" || (exact.startsWith("/app/campaigns/") && exact.endsWith("/edit"))
      ? "/app/campaigns/new"
    : exact === "/app/campaigns/templates"
      ? "/app/campaigns/templates"
    : exact.startsWith("/app/campaigns/")
      ? "/app/campaigns/view"
    : exact.startsWith("/app/growth-radar/")
      ? "/app/growth-radar/view"
    : exact === "/app/experiments/new" || (exact.startsWith("/app/experiments/") && exact.endsWith("/edit"))
      ? "/app/experiments/new"
    : exact.startsWith("/app/experiments/")
      ? "/app/experiments/view"
    : exact.startsWith("/app/admin-tools/users/")
      ? "/app/admin-tools/users"
      : exact.startsWith("/app/admin-tools/")
      ? "/app/admin-tools"
      : exact;
  const existing = pending.get(path);
  if (existing) return existing;
  const load = importers[path];
  if (!load) return Promise.resolve();
  // Swallow: a failed prefetch is not a user-facing error — the real
  // navigation will retry the import and surface any problem then.
  const promise = load().then(
    () => undefined,
    () => {
      pending.delete(path);
    },
  );
  pending.set(path, promise);
  return promise;
}

const COMMON_ROUTES = [
  "/app/analytics",
  "/app/dashboards",
  "/app/goals",
  "/app/search-visibility",
  "/app/seo",
  "/app/reports",
  "/app/settings",
];

const IDLE_PREFETCH_DELAY_MS = 5000;

export function prefetchCommonRoutes(): () => void {
  if (isConstrainedNetwork()) return () => undefined;
  const paths = [...COMMON_ROUTES];
  let cancelled = false;
  let cancelIdle = () => {};
  const next = () => {
    if (cancelled) return;
    const path = paths.shift();
    if (!path) return;
    void prefetchRoute(path).finally(() => {
      if (!cancelled) cancelIdle = onIdle(next);
    });
  };
  const timer = window.setTimeout(() => {
    cancelIdle = onIdle(next);
  }, IDLE_PREFETCH_DELAY_MS);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
    cancelIdle();
  };
}
