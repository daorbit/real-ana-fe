import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useRef, useState, lazy, Suspense, type ReactNode } from "react";
import { setNavigate } from "@/app/navigation";
import { routeKey } from "@/app/routeKey";
import { AuthProvider, useAuth } from "@/features/auth/context";
import { useIdleLock } from "@/features/auth/useIdleLock";
import { LockScreen } from "@/features/auth/components/LockScreen";
import { isLocked, subscribeLock } from "@/shared/lib/lockState";
import { WorkspaceProvider, useWorkspace } from "@/features/workspace/context";
import { WorkspaceChangedElsewhereModal } from "@/features/workspace/components/WorkspaceChangedElsewhereModal";
import { DemoProvider } from "@/features/demo/context";
import { OrbitProvider } from "@/features/orbit/components/OrbitProvider";
import { NotesProvider, NotesPanel } from "@/features/notes";
import { ErrorBoundary } from "@/shared/ui/ErrorBoundary";
import { NotFound } from "@/shared/ui/NotFound";
import { AppBootSkeleton } from "@/shared/ui/Skeletons";
import { BioPageLoader } from "@/features/bio/components/BioPageLoader";
import { ShellLayout } from "@/app/shell/ShellLayout";
import { LEGACY_ADMIN_PATHS } from "@/features/admin/lib/adminSections";
import { LegacyAdminRedirect } from "@/features/admin/components/LegacyAdminRedirect";
import { consumeWelcomePending } from "@/shared/ui/welcomePending";
import "@/app/tokens.css";
import "@/app/App.css";
import "@/polish.css";
import "@/app/controls.css";
import "@/app/viewTransitions.css";
import "@/app/dropdown.css";
// Last, so the phone layout wins over the desktop rules it adjusts.
import "@/app/mobile.css";
import "@/app/mobile-ios.css";
import "@/app/mobile-gestures.css";

// Auth screens load eagerly: they are the first thing a signed-out visitor
// sees, and a chunk fetch there would show a blank frame before the form.
import Login from "@/features/auth/pages/Login";
import ForgotPassword from "@/features/auth/pages/ForgotPassword";
import Signup from "@/features/auth/pages/Signup";
import Home from "@/features/analytics/pages/Home";

// Everything else is split out — most sessions touch only a few of these, and
// the admin and print routes are dead weight for almost everyone.
const Orbit = lazy(() => import("@/features/orbit/pages/Orbit"));
const Analytics = lazy(() => import("@/features/analytics/pages/Analytics"));
const Seo = lazy(() => import("@/features/seo/pages/Seo"));
const SearchConsole = lazy(() => import("@/features/searchConsole/pages/SearchConsole"));
const SearchConsolePageDetail = lazy(() => import("@/features/searchConsole/pages/SearchConsolePageDetail"));
const GoogleAnalytics = lazy(() => import("@/features/googleAnalytics/pages/GoogleAnalytics"));
const Compare = lazy(() => import("@/features/compare/pages/Compare"));
const Backlinks = lazy(() => import("@/features/backlinks/pages/Backlinks"));
const Tasks = lazy(() => import("@/features/tasks/pages/Tasks"));
const Campaigns = lazy(() => import("@/features/campaigns/pages/Campaigns"));
const CampaignEditor = lazy(() => import("@/features/campaigns/pages/CampaignEditor"));
const CampaignTemplates = lazy(() => import("@/features/campaigns/pages/CampaignTemplates"));
const CampaignDetail = lazy(() => import("@/features/campaigns/pages/CampaignDetail"));
const GrowthRadar = lazy(() => import("@/features/growthRadar/pages/GrowthRadar"));
const RadarOpportunity = lazy(() => import("@/features/growthRadar/pages/RadarOpportunity"));
// const Insights = lazy(() => import("@/features/insights/pages/Insights"));
// const Experiments = lazy(() => import("@/features/experiments/pages/Experiments"));
// const ExperimentEditor = lazy(() => import("@/features/experiments/pages/ExperimentEditor"));
// const ExperimentDetail = lazy(() => import("@/features/experiments/pages/ExperimentDetail"));
const SeoReportPrint = lazy(() => import("@/features/seo/pages/SeoReportPrint"));
const Workspaces = lazy(() => import("@/features/workspace/pages/Workspaces"));
const InstallSite = lazy(() => import("@/features/workspace/pages/InstallSite"));
const Developers = lazy(() => import("@/features/support/pages/Developers"));
const Members = lazy(() => import("@/features/workspace/pages/Members"));
const AuditLog = lazy(() => import("@/features/audit/pages/AuditLog"));
const Branding = lazy(() => import("@/features/branding/pages/Branding"));
const MediaLibrary = lazy(() => import("@/features/media/pages/MediaLibrary"));
const AcceptInvite = lazy(() => import("@/features/workspace/pages/AcceptInvite"));
const ConnectAuthorize = lazy(() => import("@/features/connectors/pages/ConnectAuthorize"));
const Reports = lazy(() => import("@/features/reports/pages"));
const SocialPosts = lazy(() => import("@/features/social/pages/SocialPosts"));
// const Reviews = lazy(() => import("@/features/reviews/pages/Reviews"));
const LeadCapture = lazy(() => import("@/features/leadCapture/pages/LeadCapture"));
const FormAnalytics = lazy(() => import("@/features/leadCapture/pages/FormAnalytics"));
const LeadSources = lazy(() => import("@/features/leadCapture/pages/LeadSources"));
const Revenue = lazy(() => import("@/features/revenue/pages/Revenue"));
const Bookings = lazy(() => import("@/features/leadCapture/pages/Bookings"));
const Invoices = lazy(() => import("@/features/invoices/pages/Invoices"));
const LinkFrame = lazy(() => import("@/features/customLinks/pages/LinkFrame"));
const Settings = lazy(() => import("@/features/auth/pages/Settings"));
const Apps = lazy(() => import("@/features/integrations/pages/Apps"));
const DataDeletion = lazy(() => import("@/features/auth/pages/DataDeletion"));
const WhyQuantalog = lazy(() => import("@/features/about/pages/WhyQuantalog"));
const Billing = lazy(() => import("@/features/billing/pages/Billing"));
const ComparePlans = lazy(() => import("@/features/billing/pages/ComparePlans"));
const AdminTools = lazy(() => import("@/features/admin/pages/AdminTools"));
const AdminUserDetail = lazy(() => import("@/features/admin/pages/AdminUserDetail"));
const Onboarding = lazy(() => import("@/features/auth/pages/Onboarding"));
const PublicDashboard = lazy(() => import("@/features/analytics/pages/PublicDashboard"));
const PublicSeoReport = lazy(() => import("@/features/seo/pages/PublicSeoReport"));
const Dashboards = lazy(() => import("@/features/dashboards/pages/Dashboards"));
const DashboardTemplates = lazy(() => import("@/features/dashboards/pages/DashboardTemplates"));
const DashboardView = lazy(() => import("@/features/dashboards/pages/DashboardView"));
const DashboardStudio = lazy(() => import("@/features/dashboards/pages/DashboardStudio"));
const Goals = lazy(() => import("@/features/goals/pages/Goals"));
const Funnels = lazy(() => import("@/features/funnels/pages/Funnels"));
const FunnelView = lazy(() => import("@/features/funnels/pages/FunnelView"));
const FunnelEdit = lazy(() => import("@/features/funnels/pages/FunnelEdit"));
// const Popups = lazy(() => import("@/features/popups/pages/Popups"));
// const PopupStudio = lazy(() => import("@/features/popups/pages/PopupStudio"));
const BioPages = lazy(() => import("@/features/bio/pages/BioPages"));
const BioStudio = lazy(() => import("@/features/bio/pages/BioStudio"));
const BioStats = lazy(() => import("@/features/bio/pages/BioStats"));
const PublicBio = lazy(() => import("@/features/bio/pages/PublicBio"));
const LegacyBioRedirect = lazy(() => import("@/features/bio/pages/LegacyBioRedirect"));
const EmbedWidget = lazy(() => import("@/features/embed/pages/EmbedWidget"));
const WorkspacePicker = lazy(() => import("@/features/workspace/components/picker/WorkspacePicker"));
const WelcomeOverlay = lazy(() =>
  import("@/shared/ui/WelcomeOverlay").then((m) => ({ default: m.WelcomeOverlay })),
);

function RequireSetup({ children }: { children: ReactNode }) {
  const { workspaces, loading, fetchFailed, needsChoice } = useWorkspace();
  const { user } = useAuth();
  const [locked, setLocked] = useState(isLocked());

  const [showWelcome, setShowWelcome] = useState(consumeWelcomePending);

  useEffect(() => subscribeLock(setLocked), []);

  if (loading) return <AppBootSkeleton />;

  const setupExempt = user?.demo || user?.impersonating;

  if (fetchFailed || locked) return <>{children}</>;

  const skipped = localStorage.getItem("quantalog_onboarding_skipped") === "1";
  if (!workspaces.length && !skipped && !setupExempt) {
    return <Navigate to="/app/onboarding" replace />;
  }
  return (
    <>
      {showWelcome && (
        <Suspense fallback={null}>
          <WelcomeOverlay
            name={user?.firstName || undefined}
            onDone={() => setShowWelcome(false)}
          />
        </Suspense>
      )}
      {needsChoice ? (
        <Suspense fallback={<AppBootSkeleton />}>
          <WorkspacePicker />
        </Suspense>
      ) : (
        children
      )}
    </>
  );
}

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  useIdleLock(Boolean(user?.screenLockEnabled && !user?.demo));
  if (loading) return <AppBootSkeleton />;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <WorkspaceProvider>
      <OrbitProvider>
        <NotesProvider>
          <RequireSetup>{children}</RequireSetup>
          <NotesPanel />
          <LockScreen />
          <WorkspaceChangedElsewhereModal />
        </NotesProvider>
      </OrbitProvider>
    </WorkspaceProvider>
  );
}

function ProtectedRaw({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <AppBootSkeleton />;
  if (!user) return <Navigate to="/login" replace />;
  return <WorkspaceProvider>{children}</WorkspaceProvider>;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <AppBootSkeleton />;
  if (user) {
    const pending = sessionStorage.getItem("pendingInvite");
    if (pending) return <Navigate to={pending} replace />;
    return <Navigate to="/app" replace />;
  }
  return <>{children}</>;
}

function NavigationCapture() {
  const navigate = useNavigate();
  useEffect(() => setNavigate(navigate), [navigate]);
  return null;
}

 
function FocusOnRouteChange() {
  const pathname = routeKey(useLocation().pathname);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const target =
      (document.querySelector("main h1, h1") as HTMLElement | null) ??
      (document.querySelector("main") as HTMLElement | null);
    if (!target) return;
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    const drop = () => {
      target.removeAttribute("tabindex");
      target.removeEventListener("blur", drop);
    };
    target.addEventListener("blur", drop);
  }, [pathname]);

  return null;
}

 
function RouteFrame({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary variant="route" resetKey={pathname}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </ErrorBoundary>
  );
}

 
const SELF_TRACKING_ENABLED = false;

function SelfTracking() {
  useEffect(() => {
    if (!SELF_TRACKING_ENABLED) return;
    const s = document.createElement("script");
    s.src = "https://quantalog-be.daorbit.in/tracker.js";
    s.async = true;
    s.dataset.site = "3EaS4tOSHyVG0irS";
    document.head.appendChild(s);
    return () => { document.head.removeChild(s); };
  }, []);

  return null;
}

function Root() {
  const { user, loading } = useAuth();
  if (loading) return <AppBootSkeleton />;
  return <Navigate to={user ? "/app" : "/login"} replace />;
}

export default function App() {
  return (
    <ErrorBoundary variant="app">
      <AuthProvider>
        <BrowserRouter>
          <DemoProvider>
            <SelfTracking />
            <NavigationCapture />
            <FocusOnRouteChange />
            <Routes>
              <Route path="/" element={<Root />} />
              <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
              <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
              <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />
              <Route path="/share/:token" element={<RouteFrame><PublicDashboard /></RouteFrame>} />
              <Route path="/embed/:token" element={<RouteFrame><EmbedWidget /></RouteFrame>} />
              <Route path="/l/:slug" element={<RouteFrame fallback={<BioPageLoader />}><PublicBio /></RouteFrame>} />
              <Route path="/bio/:slug" element={<RouteFrame><LegacyBioRedirect /></RouteFrame>} />
              <Route path="/invite/:token" element={<RouteFrame><AcceptInvite /></RouteFrame>} />
              <Route path="/connect/authorize" element={<RouteFrame><ConnectAuthorize /></RouteFrame>} />
              <Route path="/seo-report/:token" element={<RouteFrame><PublicSeoReport /></RouteFrame>} />
              <Route path="/data-deletion" element={<RouteFrame><DataDeletion /></RouteFrame>} />
              <Route path="/app/onboarding" element={<ProtectedRaw><RouteFrame><Onboarding /></RouteFrame></ProtectedRaw>} />
              <Route
                path="/app/seo/:siteId/report/:reportId/print"
                element={<ProtectedRaw><RouteFrame><SeoReportPrint /></RouteFrame></ProtectedRaw>}
              />
              <Route element={<Protected><ShellLayout /></Protected>}>
                <Route path="/app" element={<Home />} />
                <Route path="/app/analytics" element={<Analytics />} />
                <Route path="/app/dashboards" element={<Dashboards />} />
                <Route path="/app/dashboards/new" element={<DashboardTemplates />} />
                <Route path="/app/dashboards/studio" element={<DashboardStudio />} />
                <Route path="/app/dashboards/:id" element={<DashboardView />} />
                <Route path="/app/dashboards/:id/studio" element={<DashboardStudio />} />
                <Route path="/app/goals" element={<Goals />} />
                <Route path="/app/funnels" element={<Funnels />} />
                <Route path="/app/funnels/new" element={<FunnelEdit />} />
                <Route path="/app/funnels/:funnelId" element={<FunnelView />} />
                <Route path="/app/funnels/:funnelId/edit" element={<FunnelEdit />} />
                <Route path="/app/alerts" element={<Navigate to="/app/growth-radar?tab=alerts" replace />} />
                {/* <Route path="/app/popups" element={<Popups />} /> */}
                {/* <Route path="/app/popups/new" element={<PopupStudio />} /> */}
                {/* <Route path="/app/popups/:popupId" element={<PopupStudio />} /> */}
                <Route path="/app/bio" element={<BioPages />} />
                <Route path="/app/bio/new" element={<BioStudio />} />
                <Route path="/app/bio/:pageId" element={<BioStudio />} />
                <Route path="/app/bio/:pageId/stats" element={<BioStats />} />
                <Route path="/app/seo/:tab?" element={<Seo />} />
                <Route path="/app/search-visibility" element={<SearchConsole />} />
                <Route path="/app/search-visibility/page/:pageKey" element={<SearchConsolePageDetail />} />
                <Route path="/app/search-console" element={<SearchConsole />} />
                <Route path="/app/search-console/page/:pageKey" element={<SearchConsolePageDetail />} />
                <Route path="/app/google-analytics" element={<GoogleAnalytics />} />
                <Route path="/app/compare" element={<Compare />} />
                <Route path="/app/backlinks" element={<Backlinks />} />
                <Route path="/app/tasks" element={<Tasks />} />
                <Route path="/app/campaigns" element={<Campaigns />} />
                <Route path="/app/campaigns/templates" element={<CampaignTemplates />} />
                <Route path="/app/campaigns/:campaignId" element={<CampaignDetail />} />
                <Route path="/app/campaigns/:campaignId/edit" element={<CampaignEditor />} />
                <Route path="/app/growth-radar" element={<GrowthRadar />} />
                <Route path="/app/growth-radar/:opportunityId" element={<RadarOpportunity />} />
                {/* <Route path="/app/insights" element={<Insights />} /> */}
                {/* <Route path="/app/experiments" element={<Experiments />} /> */}
                {/* <Route path="/app/experiments/new" element={<ExperimentEditor />} /> */}
                {/* <Route path="/app/experiments/:experimentId" element={<ExperimentDetail />} /> */}
                {/* <Route path="/app/experiments/:experimentId/edit" element={<ExperimentEditor />} /> */}
                <Route path="/app/workspaces" element={<Workspaces />} />
              <Route path="/app/install" element={<InstallSite />} />
              <Route path="/app/install/:siteId" element={<InstallSite />} />
                <Route path="/app/members" element={<Members />} />
                <Route path="/app/audit-log" element={<AuditLog />} />
                <Route path="/app/orbit" element={<Orbit />} />
                <Route path="/app/branding" element={<Branding />} />
                <Route path="/app/media" element={<MediaLibrary />} />
                <Route path="/app/share" element={<Navigate to="/app/apps?app=quantalog-public-dashboard" replace />} />
                <Route path="/app/reports" element={<Reports />} />
                <Route path="/app/social" element={<SocialPosts />} />
                {/* <Route path="/app/reviews" element={<Reviews />} /> */}
                <Route path="/app/lead-capture" element={<LeadCapture />} />
                <Route path="/app/lead-insights" element={<FormAnalytics />} />
                <Route path="/app/lead-sources" element={<LeadSources />} />
                <Route path="/app/revenue" element={<Revenue />} />
                <Route path="/app/bookings" element={<Bookings />} />
                <Route path="/app/invoices" element={<Invoices />} />
                <Route path="/app/link/:slug" element={<LinkFrame />} />
                <Route path="/app/why-quantalog" element={<WhyQuantalog />} />
                <Route path="/app/developers" element={<Developers />} />
                <Route path="/app/settings/:section?" element={<Settings />} />
                <Route path="/app/apps" element={<Apps />} />
                <Route path="/app/billing" element={<Billing />} />
                <Route path="/app/billing/plans" element={<ComparePlans />} />
                {/* Admin-only, enforced by the page and by every /api/admin route. */}
                <Route path="/app/admin-tools/users/:userId" element={<AdminUserDetail />} />
                <Route path="/app/admin-tools/:section?" element={<AdminTools />} />
                {LEGACY_ADMIN_PATHS.map((legacy) => (
                  <Route key={legacy.path} path={legacy.path} element={<LegacyAdminRedirect section={legacy.section} />} />
                ))}
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </DemoProvider>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
