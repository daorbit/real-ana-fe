import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ActionIcon, Alert, Button, Group, Loader, Menu, Text } from "@mantine/core";
import { ChevronLeft, Code2, Copy, LayoutGrid, MoreHorizontal, Move, Printer, SearchX, SlidersHorizontal, Trash2 } from "lucide-react";
import { AppShell } from "@/app/AppShell";
import { EmptyState } from "@/shared/ui/EmptyState";
import { RefreshButton } from "@/shared/ui/Refresh";
import { ActivityBellIcon } from "@/features/activity/ActivityBell";
import { DashboardSkeleton } from "@/shared/ui/DashboardSkeleton";
import { useTitle } from "@/shared/lib/useTitle";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { DocsButton } from "@/shared/ui/DocsButton";
import { errMessage, notify } from "@/shared/lib/notify";
import { useWorkspace, usePermissions } from "@/features/workspace/context";
import { useDemo } from "@/features/demo/context";
import { demoDashboards } from "@/features/demo/demoDashboards";
import { isEmbeddable } from "@/features/analytics";
import { isSearchWidget } from "@/features/analytics/widgetCatalog";
import { SearchWidgetsProvider } from "@/features/searchConsole/widgets/SearchWidgetsProvider";
import { SearchConnectionBanner } from "@/features/searchConsole/widgets/SearchConnectionBanner";
import { CustomizeDrawer } from "@/features/analytics/components/CustomizeDrawer";
import { WidgetGrid } from "@/features/analytics/components/widgets/WidgetGrid";
import { WidgetRenderer } from "@/features/analytics/components/widgets/WidgetRenderer";
import { LayoutEditControls } from "@/features/analytics/components/widgets/LayoutEditControls";
import { useGetDashboardQuery, useGetEmbedsQuery } from "@/features/dashboards/api";
import { useFeatureAllowance } from "@/features/billing/hooks/useFeatureAllowance";
import { useDashboardLayout } from "@/features/dashboards/hooks/useDashboardLayout";
import { useDashboardRange } from "@/features/dashboards/hooks/useDashboardRange";
import { useDashboardActions } from "@/features/dashboards/hooks/useDashboardActions";
import { useDashboardPrint } from "@/features/dashboards/hooks/useDashboardPrint";
import { DashboardPrintCover } from "@/features/dashboards/components/print/DashboardPrintCover";
import { DashboardTitle } from "@/features/dashboards/components/DashboardTitle";
import { FavouriteButton } from "@/features/dashboards/components/FavouriteButton";
import { removeFavourite, syncFavouriteName } from "@/features/dashboards/favourites";
import { RangeControl } from "@/features/dashboards/components/RangeControl";
import { WidgetFrame } from "@/features/dashboards/components/WidgetFrame";
import { DashboardBoard } from "@/features/dashboards/components/DashboardBoard";
import { EmbedModal } from "@/features/dashboards/components/embeds/EmbedModal";
import { useFreshWidgets } from "@/features/dashboards/hooks/useFreshWidgets";
import { useDashboardData } from "@/features/dashboards/hooks/useDashboardData";
import { AskOrbitSearchButton } from "@/features/searchConsole/components/AskOrbitSearchButton";
import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import { rangeLong } from "@/features/dashboards/types";
import { TEMPLATE_MAP } from "@/features/dashboards/templates";
import type { WidgetId } from "@/features/analytics";
import classes from "@/features/dashboards/components/Dashboards.module.css";

export default function DashboardView() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { active } = useWorkspace();
  const { canEdit } = usePermissions();
  const workspaceId = active?._id;

  const { demo } = useDemo();
  const { data: realDashboard, isLoading: dashboardLoading, isError: dashboardError, error: dashboardFailure } = useGetDashboardQuery(
    { workspaceId: workspaceId ?? "", id },
    { skip: !workspaceId || !id }
  );
  const sample = demo ? demoDashboards.find((d) => d.id === id) ?? demoDashboards[0] : null;
  const dashboard = sample ?? realDashboard;
  const isLoading = !sample && dashboardLoading;
  const isError = !sample && dashboardError;
  useTitle(dashboard?.name ?? "Dashboard");

  useEffect(() => {
    if (workspaceId && dashboard && !sample) syncFavouriteName(workspaceId, dashboard.id, dashboard.name);
  }, [workspaceId, dashboard, sample]);

  const notFound = (dashboardFailure as { status?: unknown } | undefined)?.status === 404;
  useEffect(() => {
    if (workspaceId && notFound) removeFavourite(workspaceId, id);
  }, [workspaceId, notFound, id]);

  const layout = useDashboardLayout(workspaceId, dashboard);
  const fresh = useFreshWidgets();
  const openStudio = () => navigate(`/app/dashboards/${id}/studio`);
  const { range, chosen, limited, allowed, change } = useDashboardRange(dashboard, canEdit, (r) => {
    if (demo) return;
    layout.patch({ range: r }).catch((e) => notify.error(errMessage(e, "Could not save the range.")));
  });

  const { widgetData, sites, siteScope, refresh, refreshing, refetching, lastUpdated, refetchLive, liveFetching } =
    useDashboardData(workspaceId, range);
  const { duplicateDashboard, deleteDashboard } = useDashboardActions(workspaceId, demo);
  const print = useDashboardPrint();

  const [editing, setEditing] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [embedWidget, setEmbedWidget] = useState<WidgetId | null>(null);
  const { data: embeds = [] } = useGetEmbedsQuery(workspaceId ?? "", { skip: !workspaceId });
  const embedAllowance = useFeatureAllowance("embeds", embeds.length);
  const embedWidgetOf = (wid: WidgetId) => embedAllowance.guard(() => setEmbedWidget(wid));

  useEffect(() => {
    if (params.get("customize") !== "1" || !dashboard || !canEdit) return;
    setCustomizing(true);
    setParams({}, { replace: true });
  }, [params, dashboard, canEdit, setParams]);

  useEffect(() => {
    setEditing(false);
    setCustomizing(false);
  }, [id]);

  if (!workspaceId || isLoading) return <AppShell><DashboardSkeleton /></AppShell>;

  if (isError || !dashboard) {
    return (
      <AppShell>
        <EmptyState
          icon={SearchX}
          title="Dashboard not found"
          description="It may have been deleted, or it belongs to a different workspace."
          action={{ label: "All dashboards", to: "/app/dashboards", icon: LayoutGrid }}
        />
      </AppShell>
    );
  }

  const save = async (): Promise<boolean> => {
    if (demo) {
      notify.error("Turn off demo data to save layout changes.");
      return false;
    }
    try {
      await layout.save();
      notify.success("Your layout is saved.", "Dashboard updated");
      setEditing(false);
      return true;
    } catch (e) {
      notify.error(errMessage(e, "Could not save the layout."));
      return false;
    }
  };

  const discard = () => {
    layout.revert();
    setEditing(false);
  };

  const rename = (name: string) => {
    if (demo) {
      notify.error("Turn off demo data to rename a dashboard.");
      return Promise.resolve(false);
    }
    return layout
      .patch({ name })
      .then(() => true)
      .catch((e) => {
        notify.error(errMessage(e, "Could not rename the dashboard."));
        return false;
      });
  };

  const hasSearch = layout.layout.some((p) => isSearchWidget(p.id));

  const quiet = !editing && !layout.dirty;
  const template = TEMPLATE_MAP[dashboard.template] ?? TEMPLATE_MAP.blank;

  return (
    <AppShell>
      <CustomizeDrawer
        opened={customizing}
        onClose={() => setCustomizing(false)}
        title={`Customize “${dashboard.name}”`}
        intro="Pick the widgets this dashboard should show. Changes stay local until you save them."
        showReset={layout.hasDefaults}
        count={layout.layout.length}
        has={layout.has}
        spanOf={layout.spanOf}
        toggle={layout.toggle}
        setSpan={layout.setSpan}
        reset={layout.reset}
        clear={layout.clear}
        dirty={layout.dirty}
        saving={layout.saving}
        onSave={async () => {
          if (await save()) setCustomizing(false);
        }}
      />

      {print.printing && (
        <DashboardPrintCover
          workspaceId={workspaceId}
          workspaceName={active?.name ?? ""}
          title={dashboard.name}
          subtitle={dashboard.description || `${layout.layout.length} widgets`}
          rangeLabel={`Range: ${rangeLong(range)}`}
          scopeLabel={sites[0]?.name ?? ""}
          skipBranding={demo}
          onReady={print.onReady}
        />
      )}

      <div className={classes.viewHead} data-print-hide>
        <div className={`${classes.viewIntro} ${classes.accent}`} data-accent={template.accent}>
          <Link to="/app/dashboards" className={classes.crumb}>
            <ChevronLeft size={14} /> Dashboards
          </Link>
          <DashboardTitle name={dashboard.name} icon={template.icon} canEdit={canEdit} onRename={rename} />
          <div className={classes.subtitle}>
            {dashboard.description || `${layout.layout.length} widgets · ${rangeLong(range)}`}
          </div>
          {limited && (
            <div className={classes.rangeNote}>
              Showing the last 24 hours — {chosen} needs a plan that includes longer ranges.
            </div>
          )}
        </div>

        <div className={classes.viewActions}>
          {quiet && refetching && !refreshing && (
            <span className={classes.updating}><Loader size={12} color="gray" /> Updating…</span>
          )}
          {quiet && <RefreshButton onRefresh={refresh} refreshing={refreshing} lastUpdated={lastUpdated} />}
          {quiet && <RangeControl value={range} allowed={allowed} onChange={change} />}
          {quiet && <FavouriteButton workspaceId={workspaceId} id={dashboard.id} name={dashboard.name} size="lg" />}
          {canEdit && !editing && <AskOrbitSearchButton label="Edit with Orbit" onClick={openStudio} />}
          {canEdit && (
            <LayoutEditControls
              editing={editing}
              dirty={layout.dirty}
              saving={layout.saving}
              onToggleEdit={() => setEditing((v) => !v)}
              onDiscard={discard}
              onSave={save}
              onAdd={() => setCustomizing(true)}
            />
          )}
          {quiet && (
            <Menu position="bottom-end" withinPortal>
              <Menu.Target>
                <ActionIcon variant="default" size="lg" aria-label="More actions">
                  <MoreHorizontal size={16} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<Printer size={14} />} onClick={print.start} disabled={layout.layout.length === 0}>
                  Export as PDF
                </Menu.Item>
                {canEdit && !embedAllowance.locked && (
                  <Menu.Item leftSection={<Code2 size={14} />} onClick={() => embedWidgetOf(layout.layout.find((p) => isEmbeddable(p.id))?.id ?? "visitors")}>
                    Embed a widget
                  </Menu.Item>
                )}
                {canEdit && (
                  <Menu.Item leftSection={<Copy size={14} />} onClick={() => duplicateDashboard(dashboard, true)}>
                    Duplicate
                  </Menu.Item>
                )}
                {canEdit && <Menu.Divider />}
                {canEdit && (
                  <Menu.Item
                    leftSection={<Trash2 size={14} />}
                    color="red"
                    onClick={() => deleteDashboard(dashboard, () => navigate("/app/dashboards"))}
                  >
                    Delete dashboard
                  </Menu.Item>
                )}
              </Menu.Dropdown>
            </Menu>
          )}
          <Group gap="sm" wrap="nowrap" visibleFrom="sm">
            <DocsButton path={DOCS_SLUGS.dashboards} />
            <ActivityBellIcon />
          </Group>
        </div>
      </div>

      {editing && (
        <Alert color="emerald" variant="light" icon={<Move size={16} />} mb="lg">
          <Text size="sm">
            Drag the handle on any widget to move it, and use the number control to set how many
            columns wide it is. Hit <b>Save changes</b> when you're happy with it.
          </Text>
        </Alert>
      )}

      {layout.layout.length === 0 ? (
        <div className={classes.emptyCanvas}>
          <span className={classes.newIcon}><SlidersHorizontal size={18} /></span>
          <Text fw={600}>This dashboard is empty</Text>
          <Text size="sm" c="dimmed" maw={360}>
            Describe what you want to Orbit, or pick widgets yourself. Everything on Home and in Analytics is available here.
          </Text>
          {canEdit && (
            <Group gap="sm" mt={6}>
              <Button variant="light" color="emerald" leftSection={<OrbitMark size={15} />} onClick={openStudio}>
                Build it with Orbit
              </Button>
              <Button color="emerald" leftSection={<SlidersHorizontal size={15} />} onClick={() => setCustomizing(true)}>
                Add widgets
              </Button>
            </Group>
          )}
        </div>
      ) : (
        <SearchWidgetsProvider workspaceId={workspaceId}>
          {hasSearch && !editing && (
            <SearchConnectionBanner workspaceId={workspaceId} sites={sites} siteScope={siteScope} range={range} />
          )}
          {editing ? (
            <WidgetGrid
              layout={layout.layout}
              editing
              onMove={layout.move}
              onSpan={layout.setSpan}
              onRemove={layout.remove}
              render={(wid) => (
                <WidgetFrame fresh={fresh.has(wid)}>
                  <WidgetRenderer id={wid} data={widgetData} />
                </WidgetFrame>
              )}
            />
          ) : (
            <DashboardBoard
              layout={layout.layout}
              data={widgetData}
              refreshStats={refresh}
              statsBusy={refreshing}
              refetchLive={refetchLive}
              liveBusy={liveFetching}
              isFresh={(wid) => fresh.has(wid)}
              onEmbed={canEdit && !embedAllowance.locked ? embedWidgetOf : undefined}
            />
          )}
        </SearchWidgetsProvider>
      )}

      <EmbedModal
        opened={embedWidget !== null}
        workspaceId={workspaceId}
        embedId={null}
        initialWidget={embedWidget}
        initialRange={range}
        onClose={() => setEmbedWidget(null)}
      />
    </AppShell>
  );
}
