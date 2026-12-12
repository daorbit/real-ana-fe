import { lazy, Suspense, useMemo } from "react";
import { Link } from "react-router-dom";
import { Group, Button } from "@mantine/core";
import { BarChart3, FolderKanban, Plus } from "lucide-react";
import { AppShell } from "@/app/AppShell";
import { useAuth } from "@/features/auth/context";
import { EmptyState } from "@/shared/ui/EmptyState";
import { ErrorState } from "@/shared/ui/ErrorState";
import { HomeGreeting } from "@/features/analytics/components/home/HomeGreeting";
import { useLastVisit } from "@/features/analytics/hooks/useLastVisit";
import { useHomeRefresh } from "@/features/analytics/hooks/useHomeRefresh";
import { RefreshButton } from "@/shared/ui/Refresh";
import { DocsButton } from "@/shared/ui/DocsButton";
import { ActivityBellIcon } from "@/features/activity/ActivityBell";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import dimClasses from "@/features/analytics/components/layout/ScopeDim.module.css";
import { WidgetRenderer } from "@/features/analytics/components/widgets/WidgetRenderer";
import { HomeGrid } from "@/features/analytics/components/homeBoard/HomeGrid";
import type { HomeBoardValue } from "@/features/analytics/components/homeBoard/HomeBoardContext";
import { SearchWidgetsProvider } from "@/features/searchConsole/widgets/SearchWidgetsProvider";
import { useStats, useLive, useLinkedInReturn, ALL_SITES } from "@/features/analytics";
import { HOME_LAYOUT } from "@/features/analytics/homeLayout";
import { useSites } from "@/features/workspace";
import { setupStateFor } from "@/features/workspace/setupState";
import { SetupScreen } from "@/features/workspace/components/setup/SetupScreen";
import { useWorkspace } from "@/features/workspace/context";
import { DashboardSkeleton } from "@/shared/ui/DashboardSkeleton";
import { useTitle } from "@/shared/lib/useTitle";

const SetupChecklist = lazy(() => import("@/features/useCases/components/SetupChecklist"));

export default function Home() {
  useTitle("Home");
  const { active, loading } = useWorkspace();
  const { user } = useAuth();

  useLinkedInReturn();

  const siteScope = ALL_SITES;
  const workspaceId = active?._id;

  const { stats, switching, failed, refresh, refreshing, lastUpdated } = useStats(workspaceId, "24h", undefined, siteScope);
  const { live, livePages, liveCountries, audience, isFetching: liveFetching, refetch: refetchLive } = useLive(
    workspaceId,
    undefined,
    siteScope,
  );
  const lastVisit = useLastVisit(workspaceId, JSON.stringify(siteScope ?? null), stats && !switching ? stats : null);
  const { sites, lastUpdated: sitesLoadedAt, refresh: refreshSites } = useSites(workspaceId);
  const setup = setupStateFor(sites, Boolean(sitesLoadedAt));
  const showChecklist = Boolean(active?.setup?.useCases?.length) && !active?.setup?.dismissedAt;

  const { refresh: refreshWidget, busy } = useHomeRefresh({
    refreshStats: refresh,
    statsBusy: refreshing,
    refetchLive,
    liveBusy: liveFetching,
  });

  const widgetData = useMemo(
    () => ({ stats, live, livePages, liveCountries, audience, sites, siteScope, workspaceId, filterLinks: true }),
    [stats, live, livePages, liveCountries, audience, sites, siteScope, workspaceId],
  );

  const boardValue = useMemo<HomeBoardValue>(
    () => ({
      render: (id) => <WidgetRenderer id={id} data={widgetData} />,
      refresh: refreshWidget,
      busy,
    }),
    [widgetData, refreshWidget, busy],
  );

  const booting = loading || Boolean(active && !stats);

  const toolbar = (
    <Group justify="flex-end" align="center" mb="md" gap="md" wrap="wrap" className="home-toolbar" visibleFrom="sm">
      {!booting && <HomeGreeting firstName={user?.firstName ?? ""} last={lastVisit} />}
      <Group gap="sm" wrap="wrap" justify="flex-end" className="home-toolbar-btns">
        <RefreshButton onRefresh={refresh} refreshing={refreshing} lastUpdated={lastUpdated} />
        <Button component={Link} to="/app/analytics" visibleFrom="sm" leftSection={<BarChart3 size={16} />}>
          Full analytics
        </Button>
        <Group gap="sm" wrap="nowrap" visibleFrom="sm">
          <DocsButton path={DOCS_SLUGS.overview} />
          <ActivityBellIcon />
        </Group>
      </Group>
    </Group>
  );

  if (active && !stats && failed) {
    return (
      <AppShell>
        <ErrorState
          title="Couldn't load your overview"
          description="We couldn't reach your analytics just now. Your data is safe — check your connection and try again."
          onRetry={() => void refresh()}
          retrying={refreshing}
        />
      </AppShell>
    );
  }

  if (booting) {
    return (
      <AppShell>
        {toolbar}
        <DashboardSkeleton />
      </AppShell>
    );
  }

  if (!active) {
    return (
      <AppShell>
        <EmptyState
          icon={FolderKanban}
          title="No workspace yet"
          description="A workspace holds your sites and everything measured on them. Create one and the tracker snippet is a minute away."
          action={{ label: "Create a workspace", to: "/app/workspaces", icon: Plus }}
          actionNote="Free to start — no card needed."
        />
      </AppShell>
    );
  }

  if (setup) {
    return (
      <AppShell>
        <SetupScreen state={setup} workspaceId={active._id} onVerified={() => void refreshSites()} />
      </AppShell>
    );
  }

  return (
    <AppShell>
      {toolbar}

      {showChecklist && (
        <Suspense fallback={null}>
          <SetupChecklist />
        </Suspense>
      )}

      <div className={`${dimClasses.dim} an-report`} data-switching={switching || undefined}>
        <SearchWidgetsProvider>
          <HomeGrid layout={HOME_LAYOUT} value={boardValue} />
        </SearchWidgetsProvider>
      </div>
    </AppShell>
  );
}
