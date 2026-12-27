import { Suspense, useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Box } from "@mantine/core";
import { FolderKanban, Plus } from "lucide-react";
import { AppShell } from "@/app/AppShell";
import { api } from "@/app/store/api";
import { useAuth } from "@/features/auth/context";
import { useLinkedInReturn } from "@/features/analytics";
import { OnlineNow } from "@/features/analytics/components/home/OnlineNow";
import { HomeSkeleton } from "@/features/analytics/components/home/HomeSkeleton";
import { HomeBoard, SourceHome, preloadHome } from "@/features/analytics/components/home/lazyHome";
import { useHomeDay } from "@/features/analytics/hooks/useHomeDay";
import { useHomeLive } from "@/features/analytics/hooks/useHomeLive";
import { homeGreeting } from "@/features/analytics/lib/homeGreeting";
import { ConnectDataButton } from "@/features/connectData/components/ConnectDataButton";
import { useSites } from "@/features/workspace";
import { usePermissions, useWorkspace } from "@/features/workspace/context";
import { setupStateFor } from "@/features/workspace/setupState";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { useTitle } from "@/shared/lib/useTitle";
import { EmptyState } from "@/shared/ui/EmptyState";
import { ErrorState } from "@/shared/ui/ErrorState";
import { PageHeader } from "@/shared/ui/Page";
import { RefreshButton } from "@/shared/ui/Refresh";

export default function Home() {
  useTitle("Home");
  const { active, loading } = useWorkspace();
  const { canEdit } = usePermissions();
  const { user } = useAuth();
  const dispatch = useDispatch();

  useLinkedInReturn();
  useEffect(preloadHome, []);

  const workspaceId = active?._id;
  const { day, failed, refresh, refreshing, lastUpdated } = useHomeDay(workspaceId);
  const { online, refetch: refetchLive } = useHomeLive(workspaceId);
  const { sites, lastUpdated: sitesLoadedAt } = useSites(workspaceId);
  const [liveFor, setLiveFor] = useState<string | null>(null);
  const live = Boolean(workspaceId) && liveFor === workspaceId;
  const endLive = useCallback(() => setLiveFor(null), []);
  const setup = setupStateFor(sites, Boolean(sitesLoadedAt));

  const refreshAll = useCallback(() => {
    void refresh();
    refetchLive();
    dispatch(api.util.invalidateTags(["HomeWeek"]));
  }, [refresh, refetchLive, dispatch]);

  const onlineNow = day && (
    <OnlineNow online={online} active={live} onToggle={() => setLiveFor(live ? null : (workspaceId ?? null))} />
  );

  const canConnect = Boolean(setup) && canEdit;
  const title = homeGreeting(user?.firstName ?? "");

  const toolbar = (
    <>
      <Box visibleFrom="sm">
        <PageHeader
          title={title}
          docsPath={DOCS_SLUGS.overview}
          tight
          actions={
            <>
              {canConnect && <ConnectDataButton h={36} px="sm" />}
              {onlineNow}
              <RefreshButton onRefresh={refreshAll} refreshing={refreshing} lastUpdated={lastUpdated} />
            </>
          }
        />
      </Box>
      {canConnect && (
        <Box hiddenFrom="sm" mb="sm">
          <ConnectDataButton h={44} fullWidth />
        </Box>
      )}
    </>
  );

  if (active && !day && failed) {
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

  if (loading || (active && !day)) {
    return (
      <AppShell>
        {toolbar}
        <HomeSkeleton />
      </AppShell>
    );
  }

  if (!active || !day) {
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

  const board = (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeBoard
        key={active._id}
        workspaceId={active._id}
        day={day}
        online={online}
        sites={sites}
        empty={Boolean(setup)}
        live={live}
        onlineNow={onlineNow}
        onLiveEnd={endLive}
      />
    </Suspense>
  );

  if (setup) {
    const loading = (
      <>
        {toolbar}
        <HomeSkeleton />
      </>
    );
    return (
      <AppShell>
        <Suspense fallback={loading}>
          <SourceHome key={active._id} workspaceId={active._id} sites={sites} title={title} toolbar={toolbar}>
            {board}
          </SourceHome>
        </Suspense>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {toolbar}
      {board}
    </AppShell>
  );
}
