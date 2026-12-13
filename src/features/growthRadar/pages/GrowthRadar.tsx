import { Button, Tooltip } from "@mantine/core";
import { RotateCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { PageHeader } from "@/shared/ui/Page";
import { PageTabs } from "@/shared/ui/PageTabs";
import { pageTabId, pageTabPanelId } from "@/shared/ui/pageTabIds";
import { useTitle } from "@/shared/lib/useTitle";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { usePermissions, useWorkspace } from "@/features/workspace/context";
import { useWorkspaceApps } from "@/features/workspace/useWorkspaceApps";
import { QuantalogAppGate } from "@/features/integrations/components/quantalogApps/QuantalogAppGate";
import { useAlerts } from "@/features/alerts/hooks/useAlerts";
import { useAlertTest } from "@/features/alerts/hooks/useAlertTest";
import { AlertsPanel } from "@/features/alerts/components/AlertsPanel";
import { AlertsActions } from "@/features/alerts/components/AlertsActions";
import { useRadarOverview } from "../hooks/useRadarData";
import { useRadarScan } from "../hooks/useRadarScan";
import { RadarPanel } from "../components/RadarPanel";
import { defaultRadarTab, radarTabOf, type RadarTab } from "../lib/tabs";
import { radarIsEmpty } from "../lib/empty";

const TABS_ID = "growth-radar";

export default function GrowthRadar() {
  useTitle("Growth Radar");
  const { active } = useWorkspace();
  const { canEdit } = usePermissions();
  const { growthRadar: radarOn, alerts: alertsOn, goals: goalsOn } = useWorkspaceApps();
  const workspaceId = active?._id ?? "";
  const [params, setParams] = useSearchParams();
  const fallback = defaultRadarTab(radarOn, alertsOn);
  const tab = radarTabOf(params.get("tab"), fallback);

  const radar = useRadarOverview(workspaceId, radarOn);
  const { run, scanning } = useRadarScan(workspaceId);
  const alerts = useAlerts(tab === "alerts" && alertsOn && workspaceId ? workspaceId : undefined);
  const test = useAlertTest(workspaceId || undefined);

  const showStart = tab === "overview" && radarOn && Boolean(radar.overview && radarIsEmpty(radar.overview));

  const select = (next: RadarTab) => setParams(next === fallback ? {} : { tab: next }, { replace: true });

  const tabs = [
    { id: "overview" as const, label: "Overview" },
    { id: "opportunities" as const, label: "Opportunities", count: radar.overview?.counts.active },
    { id: "alerts" as const, label: "Alerts" },
    { id: "history" as const, label: "History" },
    { id: "settings" as const, label: "Settings" },
  ];

  const actions =
    tab === "alerts" ? (
      alertsOn && alerts.overview ? <AlertsActions alerts={alerts} test={test} canEdit={canEdit} /> : undefined
    ) : radarOn && canEdit && radar.overview?.canRescan ? (
      <Tooltip label="Read your data and run every check now. Up to 3 times an hour." multiline w={240} withArrow>
        <Button variant="default" leftSection={<RotateCw size={15} />} loading={scanning} onClick={() => void run()}>
          Check now
        </Button>
      </Tooltip>
    ) : undefined;

  return (
    <AppShell>
      <PageHeader
        title={showStart ? undefined : "Growth Radar"}
        description={showStart ? undefined : "What deserves attention, what just changed, and whether the fix helped."}
        docsPath={tab === "alerts" ? DOCS_SLUGS.quantalogAlerts : DOCS_SLUGS.quantalogGrowthRadar}
        actions={actions}
      />

      {!active ? null : !radarOn && !alertsOn ? (
        <QuantalogAppGate app="growthRadar" />
      ) : (
        <>
          <PageTabs items={tabs} active={tab} onChange={select} label="Growth Radar" idPrefix={TABS_ID} />
          <div role="tabpanel" id={pageTabPanelId(TABS_ID, tab)} aria-labelledby={pageTabId(TABS_ID, tab)}>
            {tab === "alerts" ? (
              <AlertsPanel workspaceId={workspaceId} alertsOn={alertsOn} goalsOn={goalsOn} canEdit={canEdit} alerts={alerts} />
            ) : (
              <RadarPanel tab={tab} radarOn={radarOn} radar={radar} workspaceId={workspaceId} canEdit={canEdit} onSelect={select} />
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}
