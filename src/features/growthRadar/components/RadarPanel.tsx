import { Stack } from "@mantine/core";
import { PanelSkeleton } from "@/shared/ui/Skeletons";
import { ErrorState } from "@/shared/ui/ErrorState";
import { SaveBarProvider } from "@/shared/ui/SaveBar";
import { QuantalogAppGate } from "@/features/integrations/components/quantalogApps/QuantalogAppGate";
import type { useRadarOverview } from "../hooks/useRadarData";
import type { RadarTab } from "../lib/tabs";
import { OverviewTab } from "./OverviewTab";
import { OpportunitiesTab } from "./OpportunitiesTab";
import { HistoryTab } from "./HistoryTab";
import { SettingsTab } from "./SettingsTab";
import { RadarStartPanel } from "./RadarStartPanel";
import { radarIsEmpty } from "../lib/empty";

export function RadarPanel({
  tab,
  radarOn,
  radar,
  workspaceId,
  canEdit,
  onSelect,
}: {
  tab: Exclude<RadarTab, "alerts">;
  radarOn: boolean;
  radar: ReturnType<typeof useRadarOverview>;
  workspaceId: string;
  canEdit: boolean;
  onSelect: (tab: RadarTab) => void;
}) {
  const { overview, loading, failed, refetch } = radar;

  if (!radarOn) return <QuantalogAppGate app="growthRadar" />;
  if (failed) return <ErrorState onRetry={() => void refetch()} />;
  if (loading || !overview) {
    return (
      <Stack gap="lg" mt="xl">
        <PanelSkeleton height={120} />
        <PanelSkeleton height={280} />
        <PanelSkeleton height={160} />
      </Stack>
    );
  }

  if (tab === "opportunities") {
    return <OpportunitiesTab workspaceId={workspaceId} cards={overview.opportunities} snoozedCount={overview.counts.snoozed} />;
  }
  if (tab === "history") return <HistoryTab workspaceId={workspaceId} historyDays={overview.historyDays} />;
  if (tab === "settings") {
    return (
      <SaveBarProvider>
        <SettingsTab workspaceId={workspaceId} canEdit={canEdit} />
      </SaveBarProvider>
    );
  }
  if (radarIsEmpty(overview)) return <RadarStartPanel overview={overview} onSettings={() => onSelect("settings")} />;
  return <OverviewTab overview={overview} onSeeAll={() => onSelect("opportunities")} onSettings={() => onSelect("settings")} />;
}
